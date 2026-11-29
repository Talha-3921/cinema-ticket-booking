import Image from "next/image";

export function CinemaScreen() {
  return (
    <div
      className="cinema-screen"
      aria-label="Cinema screen at the front of the auditorium"
    >
      <Image
        src="/assets/icons/cinema-screen-arc.svg"
        alt=""
        width={897}
        height={41.216}
      />
      <span>SCREEN</span>
    </div>
  );
}
