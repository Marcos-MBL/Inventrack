# Despliegue de InvenTrack desde cero

Guía para levantar InvenTrack en un servidor Linux nuevo (Ubuntu/Debian) con Docker.

## 0. Qué se levanta

| Servicio      | Función                                                        |
| ------------- | -------------------------------------------------------------- |
| `basedatos`   | PostgreSQL 18, sin puertos abiertos hacia fuera                |
| `migraciones` | Aplica las migraciones de Prisma y termina (estado `Exited 0`) |
| `aplicacion`  | Next.js en el puerto 3000 (solo `127.0.0.1` por defecto)       |

Los datos se guardan en el volumen `inventrack_datos_postgres`.

## 1. Requisitos

- 2 GB de RAM como mínimo (la compilación consume bastante; con menos, añade swap).
- 10 GB de disco libres.
- Acceso a Internet durante la construcción (npm, Docker Hub y Google Fonts).
- Un dominio apuntando a la IP del servidor, para tener HTTPS.

## 2. Instalar Docker y Git

```bash
sudo apt update && sudo apt install -y git curl openssl
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER
```

Cierra la sesión y vuelve a entrar. Comprueba:

```bash
docker --version
docker compose version
```

## 3. Descargar el proyecto

```bash
git clone <URL-DEL-REPOSITORIO> inventrack
cd inventrack
```

## 4. Configurar las variables

```bash
cp .env.ejemplo .env
chmod 600 .env
openssl rand -hex 24      # valor para POSTGRES_PASSWORD
openssl rand -base64 33   # valor para AUTH_SECRET
nano .env
```

| Variable            | Obligatoria | Descripción                                                           |
| ------------------- | ----------- | --------------------------------------------------------------------- |
| `POSTGRES_PASSWORD` | Sí          | Solo letras y números (va dentro de una URL)                          |
| `AUTH_SECRET`       | Sí          | Firma las sesiones. Si cambia, todos deben volver a iniciar sesión    |
| `AUTH_URL`          | Sí          | La dirección exacta del navegador, p. ej. `https://inventario.tudominio.com` |
| `POSTGRES_USER`     | No          | Por defecto `inventrack`                                              |
| `POSTGRES_DB`       | No          | Por defecto `inventrack`                                              |
| `DIRECCION_APP`     | No          | Por defecto `127.0.0.1`                                               |
| `PUERTO_APP`        | No          | Por defecto `3000`                                                    |

> `POSTGRES_PASSWORD`, `POSTGRES_USER` y `POSTGRES_DB` solo se aplican la **primera** vez,
> al crear el volumen. Cambiarlos después en `.env` no cambia la base de datos.

## 5. Construir y levantar

```bash
docker compose up -d --build
docker compose ps -a
```

Resultado esperado: `basedatos` y `aplicacion` en estado `healthy` (la aplicación tarda unos
30 segundos) y `migraciones` en `Exited (0)`.

## 6. Crear el primer administrador

La base de datos nace vacía. **No uses `prisma/seed.ts` en producción**: crea usuarios con
contraseñas de prueba públicas.

```bash
export USUARIO_CORREO="admin@tudominio.com"
export USUARIO_NOMBRE="Administrador"
read -rs -p "Contraseña (mínimo 12 caracteres): " USUARIO_CONTRASENA && export USUARIO_CONTRASENA && echo

docker compose run --rm \
  -e USUARIO_CORREO -e USUARIO_NOMBRE -e USUARIO_CONTRASENA \
  migraciones npm run crear-usuario

unset USUARIO_CONTRASENA
```

Para otros roles, añade `export USUARIO_ROL=ALMACENERO` (o `VENDEDOR`) y `-e USUARIO_ROL`.
Ejecutarlo de nuevo con el mismo correo **cambia la contraseña y el rol** de ese usuario.

## 7. Activar HTTPS

No expongas la aplicación por HTTP a Internet: las contraseñas viajarían sin cifrar.
La opción más sencilla es [Caddy](https://caddyserver.com), que obtiene el certificado solo.

Instálalo siguiendo <https://caddyserver.com/docs/install> y deja `/etc/caddy/Caddyfile` así:

```caddyfile
inventario.tudominio.com {
    reverse_proxy 127.0.0.1:3000
}
```

```bash
sudo systemctl reload caddy
sudo ufw allow OpenSSH && sudo ufw allow 80 && sudo ufw allow 443 && sudo ufw enable
```

Abre `https://inventario.tudominio.com` e inicia sesión.

> **Prueba sin dominio** (solo en tu propio equipo): pon `AUTH_URL=http://localhost:3000`
> y abre esa dirección.

## 8. (Opcional) Traer los datos de una base existente

Si ya tienes datos en otro PostgreSQL (por ejemplo, Supabase), hazlo **después del paso 5 y
antes del paso 6**, con la base nueva todavía vacía. `URL_ORIGEN` debe ser la conexión
directa o en modo sesión (puerto 5432).

```bash
read -rs -p "URL de la base de origen: " URL_ORIGEN && export URL_ORIGEN && echo

docker run --rm -e URL_ORIGEN postgres:18-alpine \
  sh -c 'pg_dump "$URL_ORIGEN" --data-only --schema=public --exclude-table=public._prisma_migrations --no-owner --no-privileges' \
  > datos.sql

docker compose exec -T basedatos sh -c 'psql -v ON_ERROR_STOP=1 --single-transaction -U "$POSTGRES_USER" -d "$POSTGRES_DB"' < datos.sql

unset URL_ORIGEN && rm datos.sql
```

Si la base de origen contiene usuarios de prueba (`@inventrack.test`), cambia sus contraseñas
con el paso 6 antes de abrir la aplicación al público.

## 9. Operación diaria

```bash
docker compose logs -f aplicacion    # ver registros
docker compose restart aplicacion    # reiniciar
docker compose down                  # detener (los datos se conservan)
```

> ⚠️ `docker compose down -v` **borra el volumen y todos los datos**.

### Actualizar a una versión nueva

Haz antes una copia de seguridad.

```bash
git pull
docker compose up -d --build
```

Las migraciones pendientes se aplican solas antes de arrancar la aplicación.

### Copia de seguridad

```bash
docker compose exec -T basedatos sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc' > copia_$(date +%F).dump
```

Guarda las copias fuera del servidor. El volumen persiste los datos, pero no es una copia de
seguridad.

### Restaurar una copia

```bash
docker compose stop aplicacion
docker compose exec -T basedatos sh -c 'pg_restore -U "$POSTGRES_USER" -d "$POSTGRES_DB" --clean --if-exists' < copia_AAAA-MM-DD.dump
docker compose start aplicacion
```

## 10. Problemas frecuentes

| Síntoma                                  | Causa probable y solución                                                  |
| ---------------------------------------- | -------------------------------------------------------------------------- |
| `Define ... en el archivo .env`          | Falta una variable obligatoria (paso 4)                                    |
| `migraciones` termina con error          | `docker compose logs migraciones`. Si es de autenticación, la contraseña no coincide con la del volumen ya creado |
| El login redirige a otra dirección       | `AUTH_URL` no coincide con la del navegador; corrígela y ejecuta `docker compose up -d` |
| La construcción se corta sin mensaje     | Falta memoria: añade swap                                                  |
| `port is already allocated`              | Cambia `PUERTO_APP` (y ajusta Caddy)                                       |
