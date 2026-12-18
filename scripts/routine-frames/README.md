# Bilder für die Routinen

Die Bilder in `public/routine/` sind Standbilder der gemeinsamen Figur (Linien-Look, Gesichtsmuskelkarte aus
`mssnr1/anima-lab-design`), gerendert mit Fayos Aufbau. Gesichtsübungen kommen in drei Stufen (Ruhe, halb, voll),
der Ablauf blendet sie nach der Stärke der Übung über. Für Tono gibt es eine ruhende Büste und je Dehnung ein Bild, in
dem die gedehnte Seite in Bernstein leuchtet. Die Lunge der Atemübung ist `public/figures/fluo.webp`, das Leuchten macht
das CSS.

So entstehen sie neu:

1. `mssnr1/Fayo` klonen, `npm install`.
2. `render.ts` nach `src/`, `render.html` und `vite.render.config.ts` ins Wurzelverzeichnis der Kopie legen.
3. `npx vite build -c vite.render.config.ts`, dann `npx vite preview -c vite.render.config.ts --port 4180`.
4. Mit Playwright (Chromium mit SwiftShader) rendern, zum Beispiel
   `node shoot.cjs out brow-lift:0:brow-lift-0 brow-lift:0.5:brow-lift-1 brow-lift:1:brow-lift-2 neck-right:1:tono-neck-right`.
5. Die PNGs als WebP (Qualität 80) nach `public/routine/` legen.

`render.html?shot=<id>&k=<0..1>` zeigt ein Bild: `id` ist eine Fayo-Übung (`face-stretch`, `brow-lift`, `eye-smoother`,
`cheek-lift`) oder eine Tono-Ansicht (`bust`, `neck-right`, `neck-left`, `shoulders`, `chest`). `&grid` legt ein
Raster alle 5 cm darüber, um Pfeile und Lichter zu setzen.

Anatomie nach Z-Anatomy (CC BY-SA 4.0) und BodyParts3D (CC BY-SA 2.1 JP), Nennung steht im Portal unten.
