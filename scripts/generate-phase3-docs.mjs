import { readFile, mkdir, writeFile } from "node:fs/promises";
import { chromium } from "playwright";

await mkdir("docs", { recursive: true });
const schema = await readFile("prisma/schema.prisma", "utf8");
const positions = {
  Genre: [36, 35], Movie: [360, 35], Showtime: [684, 35], Auditorium: [1008, 35], Cinema: [1332, 35],
  User: [36, 370], Booking: [360, 370], SeatReservation: [684, 370], Seat: [1008, 370], CatalogWriteLock: [1332, 370],
  BookingSeat: [684, 745],
};
const boxWidth = 248;
const lineHeight = 23;
const header = 37;
const escaped = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const models = Object.fromEntries([...schema.matchAll(/^model (\w+) \{\r?\n([\s\S]*?)^\}/gm)].map(([, name, source]) => {
  const [x, y] = positions[name];
  const fields = source.trim().split(/\r?\n/).flatMap(line => {
    const field = /^\s*(\w+)\s+(\S+)(.*)$/.exec(line);
    if (!field || positions[field[2].replace(/\[\]|\?/g, "")]) return [];
    const [, key, type, annotations] = field;
    return [{ key, type: annotations.includes("@db.ObjectId") ? "ObjectId" + (type.endsWith("[]") ? "[]" : "") : type,
      constraint: annotations.includes("@id") ? "PK" : annotations.includes("@unique") ? "UQ" : annotations.includes("@db.ObjectId") ? "FK" : "" }];
  });
  const relevant = {
    Movie: ["id", "publicId", "slug", "title", "durationMinutes", "language", "status", "poster", "genreIds"],
    Booking: ["id", "publicId", "userId", "showtimeId", "customerName", "customerEmail", "customerPhone", "paymentMethod", "status", "totalPkr", "ticketSnapshot", "createdAt", "cancelledAt"],
  };
  const displayed = relevant[name] ? fields.filter(field => relevant[name].includes(field.key)) : fields;
  return [name, { x, y, height: header + displayed.length * lineHeight, fields: displayed }];
}));
const connections = [
  ["Genre", "Movie", [[284,109],[360,109]], "0..*", "0..*"],
  ["Movie", "Showtime", [[608,109],[684,109]], "1", "0..*"],
  ["Cinema", "Auditorium", [[1332,109],[1256,109]], "1", "0..*"],
  ["Auditorium", "Showtime", [[1008,109],[932,109]], "1", "0..*"],
  ["Auditorium", "Seat", [[1132,210],[1132,370]], "1", "0..*"],
  ["User", "Booking", [[284,442],[360,442]], "1", "0..*"],
  ["Showtime", "Booking", [[730,256],[730,320],[530,320],[530,370]], "1", "0..*"],
  ["Showtime", "SeatReservation", [[855,256],[855,370]], "1", "0..*"],
  ["Booking", "SeatReservation", [[608,442],[684,442]], "1", "0..*"],
  ["Seat", "SeatReservation", [[1008,442],[932,442]], "1", "0..*"],
  ["Booking", "BookingSeat", [[484,706],[484,802],[684,802]], "1", "0..*"],
  ["Seat", "BookingSeat", [[1132,545],[1132,802],[932,802]], "1", "0..*"],
].map(([source,target,points,from,to]) => {
  for (const [name, point] of [[source,points[0]], [target,points.at(-1)]]) {
    const model = models[name];
    if (point[1] > model.y && point[0] > model.x && point[0] < model.x + boxWidth) point[1] = model.y + model.height;
  }
  return { source, target, points, from, to };
});
const width = 1616;
const height = 940;
function label(point, adjacent, value) {
  const horizontal = point[1] === adjacent[1];
  const dx = horizontal ? Math.sign(adjacent[0] - point[0]) * 17 : 9;
  const dy = horizontal ? -7 : Math.sign(adjacent[1] - point[1]) * 16 + 4;
  return `<text x="${point[0] + dx}" y="${point[1] + dy}" text-anchor="${horizontal ? "middle" : "start"}">${value}</text>`;
}
const edges = connections.map(({ points, from, to }) =>
  `<polyline points="${points.map(point => point.join(",")).join(" ")}" fill="none" stroke="black" stroke-width="1.5"/>` +
  label(points[0], points[1], from) + label(points.at(-1), points.at(-2), to)).join("");
const nodes = Object.entries(models).map(([name, model]) => `<g transform="translate(${model.x},${model.y})">
  <rect width="${boxWidth}" height="${model.height}" fill="white" stroke="black" stroke-width="1.5"/>
  <path d="M0 ${header} H${boxWidth}" stroke="black" stroke-width="1.5"/>
  <text x="12" y="25" font-weight="bold" font-size="18">${name}</text>
  ${model.fields.map((field, index) => `<text x="12" y="${54 + index * lineHeight}">${escaped(field.key)}</text><text x="138" y="${54 + index * lineHeight}">${escaped(field.type)}</text><text x="231" y="${54 + index * lineHeight}" text-anchor="end">${field.constraint}</text>`).join("")}
  </g>`).join("");
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}"><rect width="100%" height="100%" fill="white"/><g font-family="Arial, sans-serif" font-size="14" fill="black">${nodes}${edges}</g></svg>`;
const cells = Object.entries(models).map(([name, model]) => {
  const value = `<b style="font-size:18px">${name}</b><hr>${model.fields.map(field => `${field.key} &nbsp; ${field.type} &nbsp; ${field.constraint}`).join("<br>")}`;
  return `<mxCell id="${name}" value="${escaped(value)}" style="whiteSpace=wrap;html=1;align=left;verticalAlign=top;spacing=10;strokeColor=#000000;fillColor=#ffffff;fontColor=#000000;fontSize=14;" vertex="1" parent="1"><mxGeometry x="${model.x}" y="${model.y}" width="${boxWidth}" height="${model.height}" as="geometry"/></mxCell>`;
}).join("");
const lines = connections.map(({ source, target, points, from, to }, index) => {
  const edge = "edge" + index;
  const [a,b] = [models[source],models[target]];
  const [start,end] = [points[0], points.at(-1)];
  const style = `edgeStyle=orthogonalEdgeStyle;rounded=0;strokeColor=#000000;endArrow=none;exitX=${(start[0]-a.x)/boxWidth};exitY=${(start[1]-a.y)/a.height};entryX=${(end[0]-b.x)/boxWidth};entryY=${(end[1]-b.y)/b.height};`;
  const tags = [[from, -0.86], [to, 0.86]].map(([value, x], n) => `<mxCell id="${edge}-${n}" value="${value}" style="edgeLabel;html=1;fontColor=#000000;" vertex="1" connectable="0" parent="${edge}"><mxGeometry x="${x}" y="-1" relative="1" as="geometry"><mxPoint x="0" y="-11" as="offset"/></mxGeometry></mxCell>`).join("");
  return `<mxCell id="${edge}" style="${style}" edge="1" parent="1" source="${source}" target="${target}"><mxGeometry relative="1" as="geometry"><Array as="points">${points.slice(1,-1).map(([x,y])=>`<mxPoint x="${x}" y="${y}"/>`).join("")}</Array></mxGeometry></mxCell>${tags}`;
}).join("");
await writeFile("docs/erd.drawio", `<mxfile host="app.diagrams.net"><diagram name="Newxlist"><mxGraphModel pageWidth="${width}" pageHeight="${height}"><root><mxCell id="0"/><mxCell id="1" parent="0"/>${cells}${lines}</root></mxGraphModel></diagram></mxfile>\n`);
const browser = await chromium.launch({ channel: "msedge", headless: true });
try {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2 });
  await page.setContent(`<body style="margin:0">${svg}</body>`);
  await page.locator("svg").screenshot({ path: "docs/erd.png" });
} finally { await browser.close(); }

const movie = { title: "Evening Feature", genres: ["Drama"], language: "English", durationMinutes: 95, year: 2026, status: "now-showing", audienceRating: 7, ageRating: "PG", synopsis: "A university demonstration movie.", tagline: "One night in the city" };
const cinema = { name: "Screening Room", city: "Islamabad", location: "City Centre", address: "Main Street", supportedFormats: ["2D"], auditorium: { name: "Screen One", rows: 8, seatsPerRow: 12 } };
const showtime = { movieId: "{{movieId}}", cinemaId: "{{cinemaId}}", auditoriumId: "{{auditoriumId}}", date: "{{showDate}}", time: "18:30", format: "2D", pricePkr: 900 };
const booking = { showtimeId: "{{showtimeId}}", seatIds: ["{{seatId}}"], requestId: "{{$guid}}", customer: { fullName: "Example Customer", email: "customer@example.test", phone: "03001234567" }, paymentMethodId: "payment-cash" };
function endpoint(method, path, auth, codes, body, query = [], description = "") {
  const items = query.map(([key,value]) => ({key,value}));
  const suffix = items.length ? "?" + items.map(({key,value})=>key+"="+value).join("&") : "";
  return { name: method + " " + path, request: {
    method, header: body ? [{ key: "Content-Type", value: "application/json" }] : [],
    url: { raw: "{{baseUrl}}" + path + suffix, host: ["{{baseUrl}}"], path: path.slice(1).split("/"), query: items },
    description: auth + " access. Expected HTTP " + codes + ". " + description,
    ...(body ? { body: { mode: "raw", raw: JSON.stringify(body, null, 2), options: {raw:{language:"json"}} } } : {}),
  } };
}
const publicApi = [
  endpoint("GET","/api/auth/session","Public","200",null,[],"Returns the currently signed-in session if present."),
  endpoint("GET","/api/movies","Public","200, 400",null,[["q","Dune"],["genre","Thriller"],["language","English"],["status","now-showing"],["page","1"],["limit","10"]]),
  endpoint("GET","/api/movies/{{movieId}}","Public","200, 400, 404"),
  endpoint("GET","/api/genres","Public","200"),
  endpoint("GET","/api/cinemas","Public","200"),
  endpoint("GET","/api/cinemas/{{cinemaId}}","Public","200, 400, 404"),
  endpoint("GET","/api/cinemas/{{cinemaId}}/auditoriums","Public","200, 400, 404"),
  endpoint("GET","/api/showtimes","Public","200, 400",null,[["movieId","{{movieId}}"],["cinemaId","{{cinemaId}}"],["date","{{showDate}}"],["page","1"],["limit","20"]]),
  endpoint("GET","/api/showtimes/{{showtimeId}}","Public","200, 400, 404"),
];
const protectedApi = [
  endpoint("GET","/api/me","Authenticated","200, 401"),
  endpoint("GET","/api/showtimes/{{showtimeId}}/seats","Authenticated","200, 400, 401, 404"),
  endpoint("GET","/api/bookings","Authenticated owner","200, 400, 401",null,[["page","1"],["limit","25"]]),
  endpoint("POST","/api/bookings","Authenticated","201, 200, 400, 401, 404, 409",booking,[],"For retries, replace the random variable with the same explicit UUID on every attempt."),
  endpoint("GET","/api/bookings/{{bookingId}}","Authenticated owner","200, 400, 401, 404"),
  endpoint("PATCH","/api/bookings/{{bookingId}}","Owner or administrator","200, 400, 401, 404, 409",{status:"cancelled"}),
  endpoint("DELETE","/api/bookings/{{bookingId}}","Owner or administrator","200, 400, 401, 404, 409",null,[],"Cancels, releases seats and retains historical data."),
];
const adminApi = [
  endpoint("GET","/api/admin/stats","Administrator","200, 401, 403"),
  endpoint("GET","/api/admin/bookings","Administrator","200, 400, 401, 403",null,[["q",""],["status","CONFIRMED"],["page","1"],["limit","25"]]),
  ...[["movies","movieId",movie,{ featured:true }],["cinemas","cinemaId",cinema,{ location:"Updated location" }],["showtimes","showtimeId",showtime,{ pricePkr:950 }]].flatMap(([name,id,create,patch]) => [
    endpoint("POST","/api/"+name,"Administrator","201, 400, 401, 403, 404, 409",create),
    endpoint("PATCH","/api/"+name+"/{{"+id+"}}","Administrator","200, 400, 401, 403, 404, 409",patch),
    endpoint("DELETE","/api/"+name+"/{{"+id+"}}","Administrator","200, 400, 401, 403, 404, 409"),
  ]),
];
const collection = {
  info: { name: "Newxlist cinema API", schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json",
    description: "Sign in at the same base URL in a browser. Import only that site's Auth.js session cookie into Postman's local cookie jar with Postman Interceptor or the Cookies manager. Include numbered chunks if present. HTTPS uses a secure cookie, so keep the origin and protocol identical. Select a matching USER or ADMIN session, verify it with GET /api/me, and clear the jar when switching roles. Never sync or export live cookies. Identifier and date variables must reference records from your demo environment. Unexpected failures use 500 with an error message." },
  variable: Object.entries({baseUrl:"http://localhost:3000",movieId:"movie-dune",cinemaId:"",auditoriumId:"",showtimeId:"",showDate:"",seatId:"",bookingId:""}).map(([key,value])=>({key,value})),
  item: [["Public catalog",publicApi],["Account and bookings",protectedApi],["Administration",adminApi]].map(([name,item])=>({name,item})),
};
await writeFile("docs/Newxlist.postman_collection.json", JSON.stringify(collection, null, 2) + "\n");

const architectureNodes = [
  ["browser", 355, 60, 390, 84, "Browser / Client Components", "Guest · USER · ADMIN"],
  ["pages", 152, 210, 410, 80, "Next.js Page Requests", "proxy.ts checks matched routes"],
  ["components", 50, 365, 300, 82, "Server Components", "Catalog pages · Checkout · Tickets"],
  ["actions", 400, 365, 300, 82, "Server Actions", "Registration · CRUD · Booking"],
  ["handlers", 750, 365, 300, 82, "Route Handlers", "Auth.js · Catalog API · Booking API"],
  ["access", 250, 515, 600, 82, "Validation and Access Control", "Zod · Auth.js session · Database role · Ownership"],
  ["services", 250, 650, 600, 82, "Server-Only Database Services", "Catalog queries · Booking and cancellation transactions"],
  ["prisma", 250, 785, 600, 74, "Shared Prisma Client", ""],
  ["mongo", 250, 912, 600, 82, "MongoDB Atlas", "Users · Catalog · Bookings · Seat reservations"],
];
const architectureEdges = [
  ["browser", "pages", [[460,144],[460,174],[357,174],[357,210]]],
  ["browser", "handlers", [[745,102],[900,102],[900,365]]],
  ["pages", "components", [[275,290],[275,326],[200,326],[200,365]]],
  ["pages", "actions", [[450,290],[450,326],[550,326],[550,365]]],
  ["components", "access", [[200,447],[200,478],[370,478],[370,515]]],
  ["actions", "access", [[550,447],[550,515]]],
  ["handlers", "access", [[900,447],[900,478],[730,478],[730,515]]],
  ["access", "services", [[550,597],[550,650]]],
  ["services", "prisma", [[550,732],[550,785]]],
  ["prisma", "mongo", [[550,859],[550,912]]],
];
const architectureWidth = 1100;
const architectureHeight = 1040;
const architectureSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${architectureWidth}" height="${architectureHeight}"><rect width="100%" height="100%" fill="white"/><defs><marker id="arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z" fill="black"/></marker></defs><g font-family="Arial, sans-serif" text-anchor="middle" fill="black"><text x="550" y="34" font-size="25" font-weight="bold">Newxlist Application Architecture</text>${architectureEdges.map(([, , points]) => `<polyline points="${points.map(point => point.join(",")).join(" ")}" fill="none" stroke="black" stroke-width="1.8" marker-end="url(#arrow)"/>`).join("")}${architectureNodes.map(([,x,y,w,h,title,subtitle]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="white" stroke="black" stroke-width="2"/><text x="${x+w/2}" y="${y+(subtitle?35:h/2+7)}" font-size="21" font-weight="bold">${escaped(title)}</text>${subtitle?`<text x="${x+w/2}" y="${y+60}" font-size="16">${escaped(subtitle)}</text>`:""}`).join("")}</g></svg>`;
const architectureCells = architectureNodes.map(([id,x,y,w,h,title,subtitle]) => {
  const value = `<b style="font-size:21px">${title}</b>${subtitle ? `<br><span style="font-size:16px">${subtitle}</span>` : ""}`;
  return `<mxCell id="${id}" vertex="1" parent="1" value="${escaped(value)}" style="rounded=1;arcSize=12;whiteSpace=wrap;html=1;strokeWidth=2;strokeColor=#000000;fillColor=#ffffff;fontColor=#000000;align=center;verticalAlign=middle;"><mxGeometry x="${x}" y="${y}" width="${w}" height="${h}" as="geometry"/></mxCell>`;
}).join("");
const architectureLines = architectureEdges.map(([source,target,points],index) => {
  const [,ax,ay,aw,ah] = architectureNodes.find(([id]) => id === source);
  const [,bx,by,bw,bh] = architectureNodes.find(([id]) => id === target);
  const [x,y] = points[0];
  const [ex,ey] = points.at(-1);
  const style = `edgeStyle=segmentEdgeStyle;rounded=0;strokeWidth=2;strokeColor=#000000;endArrow=block;endFill=1;exitX=${(x-ax)/aw};exitY=${(y-ay)/ah};entryX=${(ex-bx)/bw};entryY=${(ey-by)/bh};`;
  return `<mxCell id="a${index}" edge="1" parent="1" source="${source}" target="${target}" style="${style}"><mxGeometry relative="1" as="geometry"><Array as="points">${points.slice(1,-1).map(([px,py]) => `<mxPoint x="${px}" y="${py}"/>`).join("")}</Array></mxGeometry></mxCell>`;
}).join("");
const titleCell = '<mxCell id="title" vertex="1" parent="1" value="Newxlist Application Architecture" style="text;html=1;align=center;verticalAlign=middle;fontStyle=1;fontSize=25;fontColor=#000000;"><mxGeometry x="250" y="7" width="600" height="36" as="geometry"/></mxCell>';
await writeFile("docs/architecture.drawio", `<mxfile host="app.diagrams.net"><diagram name="Newxlist Architecture"><mxGraphModel pageWidth="${architectureWidth}" pageHeight="${architectureHeight}" background="#ffffff"><root><mxCell id="0"/><mxCell id="1" parent="0"/>${titleCell}${architectureCells}${architectureLines}</root></mxGraphModel></diagram></mxfile>\n`);
const architectureBrowser = await chromium.launch({ channel: "msedge", headless: true });
try {
  const page = await architectureBrowser.newPage({ viewport: { width: architectureWidth, height: architectureHeight }, deviceScaleFactor: 2 });
  await page.setContent(`<body style="margin:0">${architectureSvg}</body>`);
  await page.locator("svg").screenshot({ path: "docs/architecture.png" });
} finally { await architectureBrowser.close(); }
