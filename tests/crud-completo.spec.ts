import { expect, test, type Page } from "@playwright/test";

// Requisitos: la aplicación levantada (npm run dev) y los usuarios de prueba
// creados con prisma/seed.ts. Se necesita el rol Administrador porque es el
// único que puede gestionar categorías.
const URL_BASE = process.env.URL_BASE ?? "http://localhost:3000";
const CORREO_ADMIN = process.env.CORREO_ADMIN ?? "admin@inventrack.test";
const CONTRASENA_ADMIN = process.env.CONTRASENA_ADMIN ?? "admin1234";

const CATEGORIA = "Prueba Cat";
const CATEGORIA_EDITADA = "Prueba Cat Editada";
const PROVEEDOR = "Proveedor Test";
const CORREO_PROVEEDOR = "proveedor.test@ejemplo.com";
const PRODUCTO = "Producto Test";

test.use({ headless: true, baseURL: URL_BASE });

test.describe("CRUD completo de InvenTrack", () => {
  // Cada prueba depende de los datos creados por la anterior.
  test.describe.configure({ mode: "serial" });

  let pagina: Page;
  const erroresDePagina: string[] = [];
  // Solo se limpia lo que esta ejecución haya creado.
  const creado = { categoria: false, proveedor: false, producto: false };

  const fila = (nombre: string) =>
    pagina.getByRole("row").filter({ has: pagina.getByRole("cell", { name: nombre, exact: true }) });

  async function eliminarRegistro(ruta: string, nombre: string, boton: string) {
    await pagina.goto(ruta);
    await fila(nombre).getByRole("button", { name: boton }).click();
    await pagina.getByRole("dialog").getByRole("button", { name: "Eliminar", exact: true }).click();
    await expect(fila(nombre)).toHaveCount(0);
  }

  test.beforeAll(async ({ browser }) => {
    pagina = await browser.newPage({ baseURL: URL_BASE });
    pagina.on("pageerror", (error) => erroresDePagina.push(error.message));

    await pagina.goto("/login");
    await pagina.getByLabel("Correo electrónico").fill(CORREO_ADMIN);
    await pagina.getByLabel("Contraseña").fill(CONTRASENA_ADMIN);
    await pagina.getByRole("button", { name: "Iniciar sesión" }).click();
    await expect(pagina).toHaveURL(/\/inventario$/);
  });

  test.afterEach(() => {
    expect(erroresDePagina, "No debe haber errores de JavaScript en la página").toEqual([]);
  });

  test.afterAll(async () => {
    // El producto va primero: bloquea el borrado de su categoría y proveedor.
    if (creado.producto) {
      await eliminarRegistro("/inventario/productos", PRODUCTO, "Eliminar producto");
    }
    if (creado.proveedor) {
      await eliminarRegistro("/proveedores", PROVEEDOR, "Eliminar proveedor");
    }
    if (creado.categoria) {
      await eliminarRegistro("/categorias", CATEGORIA_EDITADA, "Eliminar categoría");
    }
    await pagina.close();
  });

  test("Categorías: crear, editar y verificar en la lista", async () => {
    await pagina.goto("/categorias");
    await expect(pagina.getByRole("table")).toBeVisible();
    await expect(fila(CATEGORIA), "Ya existe de una ejecución anterior").toHaveCount(0);
    await expect(fila(CATEGORIA_EDITADA), "Ya existe de una ejecución anterior").toHaveCount(0);

    const dialogo = pagina.getByRole("dialog");

    await pagina.getByRole("button", { name: "Nueva categoría" }).click();
    await dialogo.getByLabel("Nombre").fill(CATEGORIA);
    await dialogo.getByRole("button", { name: "Crear" }).click();
    await expect(dialogo).toBeHidden();
    await expect(fila(CATEGORIA)).toBeVisible();
    creado.categoria = true;

    await fila(CATEGORIA).getByRole("button", { name: "Editar categoría" }).click();
    await dialogo.getByLabel("Nombre").fill(CATEGORIA_EDITADA);
    await dialogo.getByRole("button", { name: "Guardar" }).click();
    await expect(dialogo).toBeHidden();

    await pagina.reload();
    await expect(fila(CATEGORIA_EDITADA)).toBeVisible();
    await expect(fila(CATEGORIA)).toHaveCount(0);
  });

  test("Proveedores: crear con un correo válido", async () => {
    await pagina.goto("/proveedores");
    await expect(pagina.getByRole("table")).toBeVisible();
    await expect(fila(PROVEEDOR), "Ya existe de una ejecución anterior").toHaveCount(0);

    const dialogo = pagina.getByRole("dialog");

    await pagina.getByRole("button", { name: "Nuevo proveedor" }).click();
    await dialogo.getByLabel("Nombre de contacto").fill(PROVEEDOR);
    await dialogo.getByLabel("Correo").fill(CORREO_PROVEEDOR);
    // El esquema Zod también exige el teléfono (7 a 15 dígitos).
    await dialogo.getByLabel("Teléfono").fill("987654321");
    await dialogo.getByRole("button", { name: "Crear" }).click();
    await expect(dialogo).toBeHidden();

    await pagina.reload();
    await expect(fila(PROVEEDOR)).toContainText(CORREO_PROVEEDOR);
    creado.proveedor = true;
  });

  test("Productos: crear usando la categoría y el proveedor anteriores", async () => {
    await pagina.goto("/inventario/productos/nuevo");

    await pagina.getByLabel("Nombre").fill(PRODUCTO);
    await pagina.getByLabel("Descripción").fill("Producto creado por la prueba automatizada");

    await pagina.getByRole("combobox", { name: "Categoría" }).click();
    await pagina.getByRole("option", { name: CATEGORIA_EDITADA, exact: true }).click();
    await pagina.getByRole("combobox", { name: "Proveedor" }).click();
    await pagina.getByRole("option", { name: PROVEEDOR, exact: true }).click();

    await pagina.getByLabel("Precio").fill("25.50");
    await pagina.getByLabel("Stock actual").fill("10");
    await pagina.getByLabel("Stock mínimo").fill("2");
    await pagina.getByRole("button", { name: "Guardar producto" }).click();

    await expect(pagina).toHaveURL(/\/inventario\/productos$/);
    await expect(fila(PRODUCTO)).toContainText(CATEGORIA_EDITADA);
    creado.producto = true;
    await expect(fila(PRODUCTO)).toContainText(PROVEEDOR);
    await expect(fila(PRODUCTO)).toContainText("10 en stock");
  });
});
