"""
Fiesta Viva · Reto 9
Generación de imágenes responsivas de 400 px.

Requiere:
    python -m pip install Pillow

Ejecutar:
    python generar_imagenes.py
"""

from pathlib import Path
from PIL import Image

CARPETA = Path(__file__).resolve().parent / "img"

NOMBRES = [
    "servicio-cumpleanos",
    "servicio-bodas",
    "servicio-quinceanero",
    "servicio-baby-shower",
    "servicio-corporativo",
    "servicio-infantil",
    "galeria-mesa-postres",
    "galeria-arco-globos",
    "galeria-pista-baile",
    "galeria-brindis",
]

LIMITE_WEBP = 15 * 1024


def guardar_webp_optimizado(imagen, destino):

    for calidad in (72, 68, 64, 60, 56, 52, 48, 44):

        imagen.save(
            destino,
            "WEBP",
            quality=calidad,
            method=6
        )

        peso = destino.stat().st_size

        if peso < LIMITE_WEBP:
            return peso

    raise RuntimeError(
        f"{destino.name} supera los 15 KB."
    )


def main():

    for nombre in NOMBRES:

        origen_webp = CARPETA / f"{nombre}.webp"
        origen_jpg = CARPETA / f"{nombre}.jpg"

        if not origen_webp.exists():

            raise FileNotFoundError(
                f"No se encontró: {origen_webp}"
            )

        with Image.open(origen_webp) as original:

            imagen = original.convert("RGB")

            proporcion = 400 / imagen.width

            alto = round(imagen.height * proporcion)

            reducida = imagen.resize(
                (400, alto),
                Image.Resampling.LANCZOS
            )

            # WebP optimizado.
            destino_webp = CARPETA / f"{nombre}-400.webp"

            peso_webp = guardar_webp_optimizado(
                reducida,
                destino_webp
            )

            # JPG de 400 px.
            destino_jpg = CARPETA / f"{nombre}-400.jpg"

            reducida.save(
                destino_jpg,
                "JPEG",
                quality=76,
                optimize=True,
                progressive=True
            )

            # Crear el JPG original de Baby shower
            # porque no existía en el ZIP inicial.
            if not origen_jpg.exists():

                imagen.save(
                    origen_jpg,
                    "JPEG",
                    quality=84,
                    optimize=True,
                    progressive=True
                )

                print(
                    f"Respaldo creado: {origen_jpg.name}"
                )

            print(
                f"{nombre}: "
                f"WebP 400 = {peso_webp / 1024:.1f} KB | "
                f"JPG 400 = {destino_jpg.stat().st_size / 1024:.1f} KB"
            )

    print("\nProceso terminado correctamente.")


if __name__ == "__main__":
    main()


