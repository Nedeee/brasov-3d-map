# Documentația proiectului (LaTeX)

Documentația în limba română a proiectului „Hartă 3D interactivă a Brașovului”, scrisă în LaTeX (XeLaTeX).

## Compilare

Cerințe: MiKTeX (sau TeX Live) cu XeLaTeX. Fonturile folosite (Libertinus, Fira Sans, JetBrains Mono) sunt incluse în MiKTeX; pachetele lipsă se instalează automat.

```powershell
powershell -File build.ps1
```

Scriptul rulează XeLaTeX de două ori (pentru cuprins, liste și referințe) și produce `main.pdf`.

## Ce modifici ca să completezi copertă

În `main.tex`, la începutul fișierului:

- `\studentul`: numele studentului;
- `\grupa`: grupa;
- `\coordonatorul`: scrie numele coordonatorului în locul liniei punctate (de exemplu `\newcommand{\coordonatorul}{Conf.\ dr.\ ing.\ Nume Prenume}`).

## Structura

| Fișier / director | Rol |
|---|---|
| `main.tex` | Copertă, cuprins, liste, ordinea capitolelor |
| `preambul.tex` | Pagină, fonturi, culori, titluri, legende, stiluri de cod |
| `capitole/` | Un fișier pentru fiecare capitol (01 – 10) |
| `figuri/` | Diagramele desenate în TikZ (arhitectură, paletă, curbe de mișcare etc.) |
| `img/` | Capturile de ecran și siglele |

Figurile, tabelele și fragmentele de cod sunt numerotate automat (Figura N, Tabelul N, Cod N), iar referințele din text (`\ref{...}`) se actualizează singure.
