const circle = (x, y, r, color = "currentColor") =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const path = (d, c = "currentColor") => `<path fill="${c}" d="${d}"/>`;
const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const spin = (n, s) =>
  repeat(n, (i) => `<g transform="rotate(${(360 * i) / n} 150 110)">${s}</g>`);
export function art(i) {
  const a = "var(--a)",
    b = "var(--b)",
    w = "#fff4dc",
    k = "#141416";
  const wheel = (x) =>
    circle(x, 151, 26, k) +
    circle(x, 151, 16, w) +
    circle(x, 151, 11, k) +
    circle(x, 151, 4, w);
  const designs = [
    `<g transform="rotate(-12 150 110)"><ellipse cx="146" cy="172" rx="117" ry="26" fill="${k}"/><ellipse cx="146" cy="162" rx="117" ry="26" fill="${w}"/><circle cx="228" cy="101" r="32" stroke="${w}" stroke-width="16" fill="none"/>` +
      path("M47 72H227Q220 176 137 176T47 72", w) +
      '<ellipse cx="137" cy="72" rx="90" ry="29" fill="#ffbc87"/><ellipse cx="137" cy="74" rx="80" ry="23" fill="#271214"/>' +
      path("M118 81Q169 61 131 46T142 4Q130 24 162 41T118 81", w) +
      circle(113, 124, 6, k) +
      circle(157, 124, 6, k) +
      '<path d="M118 139q18 23 35 0" fill="none" stroke="#211" stroke-width="5"/></g>',
    circle(176, 107, 94, a) +
      path(
        "M4 148L12 120L63 107L114 73Q148 64 187 72L242 102L285 111L297 151H7Z",
        w,
      ) +
      path(
        "M79 107L119 78H149L143 104ZM151 104L157 78H183L227 102ZM4 143H294V154H4ZM23 119L65 114L49 123H20ZM260 112H288V122H268Z",
        k,
      ) +
      wheel(64) +
      wheel(239),
    circle(150, 110, 102) +
      spin(32, path("M142 9l11 12h8L150 9", b)) +
      circle(150, 110, 74, b) +
      circle(150, 110, 64) +
      spin(6, path("M144 110L134 46H165L156 110", b)) +
      circle(150, 110, 18) +
      circle(150, 110, 9, a),
    spin(12, path("M147 108L132 14L160 8Z", a)) +
      '<g transform="rotate(-14 150 110)">' +
      path(
        "M65 64Q150 40 235 64L273 161Q264 208 207 145H93Q33 207 27 161Z",
        k,
      ) +
      path("M47 145L77 70H224L254 145L210 120H90Z") +
      path("M85 79H99V94H114V108H99V123H85V108H70V94H85Z", k) +
      circle(198, 107, 10, k) +
      circle(220, 90, 10, k) +
      "</g>",
    spin(9, circle(150, 51, 39, a)) + circle(150, 110, 45),
    circle(150, 110, 101, k) +
      spin(40, path("M149 15h2v16h-2z", w)) +
      circle(150, 110, 67, a) +
      circle(150, 110, 53, k) +
      circle(150, 110, 36, b) +
      circle(134, 94, 10, w),
    path("M30 188L133 22L256 188Z") +
      path("M101 72L133 22L178 83L141 65L119 89Z", w) +
      path("M123 188L215 67L297 188Z", a) +
      circle(230, 39, 24, a),
    circle(150, 110, 102) +
      circle(150, 110, 90, a) +
      spin(7, circle(150, 49, 18, b)) +
      circle(150, 110, 24, b),
    spin(2, path("M25 103H150V118H25ZM48 49H76V169H48ZM15 72H41V147H15Z")) +
      circle(150, 110, 19, a),
    circle(150, 110, 99, a) +
      path("M51 189V80L156 33V190ZM166 190V70L241 95V190Z") +
      repeat(4, (j) => path("M70 " + (95 + j * 23) + "h67v8H70Z", b)),
    circle(150, 110, 99, k) +
      repeat(
        5,
        (j) =>
          '<circle cx="150" cy="110" r="' +
          (55 + j * 9) +
          '" stroke="#444" fill="none"/>',
      ) +
      circle(150, 110, 46, a) +
      circle(150, 110, 7, k),
    path("M83 17H217V142Q150 260 83 142Z") +
      circle(150, 91, 49, b) +
      spin(5, circle(150, 53, 17, a)),
    circle(150, 110, 99, a) +
      path("M69 50L121 82H179L231 50V134Q150 239 69 134Z") +
      circle(113, 113, 10, k) +
      circle(187, 113, 10, k) +
      path("M136 135H164L150 148Z", k),
    spin(3, path("M112 15H188L168 108H132Z")) + circle(150, 110, 45, a),
    circle(106, 110, 80) + circle(194, 110, 80, a) + circle(150, 110, 31, w),
  ];
  return (
    '<svg aria-hidden="true" viewBox="0 0 300 220">' + designs[i] + "</svg>"
  );
}
