import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import sequelize from '../config/database.js';
import {
  Local,
  HorarioAtencion,
  Usuario,
  Categoria,
  Producto,
  GrupoOpcion,
  OpcionItem,
  Pedido,
  PedidoDetalle,
  Valoracion,
  ValoracionProducto
} from '../models/relaciones.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const localSeedsPath = path.resolve(__dirname, './datos-semilla.json');
const rootSeedsPath = path.resolve(__dirname, '../../../datos-semilla.json');
const seedsPath = fs.existsSync(localSeedsPath) ? localSeedsPath : rootSeedsPath;

const CONTRASENA_DEMO = 'Ulima2026';

async function migrate() {
  try {
    const raw = fs.readFileSync(seedsPath, 'utf-8');
    const seeds = JSON.parse(raw);

    await sequelize.sync({ force: true });
    console.log('Tablas sincronizadas correctamente.');

    // 1. Migrar Locales y sus Horarios de Atención (1:N)
    const localIdMap = new Map();
    for (const loc of seeds.locales || []) {
      const creado = await Local.create(
        {
          nombreComercial: loc.nombreComercial,
          ruc: loc.ruc,
          sede: loc.sede,
          ubicacionCampus: loc.ubicacionCampus,
          correo: loc.correo,
          telefono: loc.telefono,
          descripcion: loc.descripcion || '',
          logotipo: loc.logotipo || '',
          fotografias: loc.fotografias || [],
          tiempoEstimadoMin: loc.tiempoEstimadoMin ?? 15,
          estado: loc.estado || 'cerrado',
          motivoSuspension: loc.motivoSuspension ?? null,
          calificacionPromedio: loc.calificacionPromedio ?? 0,
          totalCalificaciones: loc.totalCalificaciones ?? 0,
          horarioAtencion: (loc.horarioAtencion || []).map((h) => ({
            dia: h.dia,
            abierto: Boolean(h.abierto),
            horaApertura: h.horaApertura,
            horaCierre: h.horaCierre
          }))
        },
        {
          include: [{ model: HorarioAtencion, as: 'horarioAtencion' }]
        }
      );
      localIdMap.set(loc.id, creado.id);
    }
    console.log(`Locales migrados: ${localIdMap.size}`);

    // 2. Migrar Usuarios (Local 1:N Usuario para encargados)
    const usuarioIdMap = new Map();
    for (const usr of seeds.usuarios || []) {
      const creado = await Usuario.create({
        rol: usr.rol,
        correo: usr.correo.toLowerCase(),
        password: CONTRASENA_DEMO,
        telefono: usr.telefono,
        nombres: usr.nombres || 'Usuario',
        apellidos: usr.apellidos || '',
        pedidosTotales: usr.pedidosTotales ?? 0,
        pedidosNoRecogidos: usr.pedidosNoRecogidos ?? 0,
        localId: usr.localId ? localIdMap.get(usr.localId) ?? null : null,
        estadoCuenta: usr.estadoCuenta || 'activo',
        motivoBloqueo: usr.motivoBloqueo ?? null,
        fechaRegistro: usr.fechaRegistro ? new Date(usr.fechaRegistro) : new Date()
      });
      usuarioIdMap.set(usr.id, creado.id);
    }

    // Asegurar que todos los comensales referenciados en pedidos existan (integridad referencial FK)
    for (const ped of seeds.pedidos || []) {
      if (ped.comensalId && !usuarioIdMap.has(ped.comensalId)) {
        const partesNombre = String(ped.comensalNombre || 'Comensal ULima').trim().split(' ');
        const nombres = partesNombre[0] || 'Comensal';
        const apellidos = partesNombre.slice(1).join(' ') || 'ULima';

        const creado = await Usuario.create({
          rol: 'comensal',
          correo: (ped.comensalCorreo || `${ped.comensalId}@aloe.ulima.edu.pe`).toLowerCase(),
          password: CONTRASENA_DEMO,
          telefono: ped.comensalTelefono || '999 000 000',
          nombres,
          apellidos,
          pedidosTotales: 1,
          pedidosNoRecogidos: 0,
          localId: null,
          estadoCuenta: 'activo',
          motivoBloqueo: null
        });
        usuarioIdMap.set(ped.comensalId, creado.id);
      }
    }
    console.log(`Usuarios migrados: ${usuarioIdMap.size}`);

    // 3. Migrar Categorías (Local 1:N Categoria)
    const categoriaIdMap = new Map();
    for (const cat of seeds.categorias || []) {
      const localId = localIdMap.get(cat.localId);
      if (!localId) continue;

      const creada = await Categoria.create({
        localId,
        nombre: cat.nombre,
        orden: cat.orden ?? 1
      });
      categoriaIdMap.set(cat.id, creada.id);
    }
    console.log(`Categorías migradas: ${categoriaIdMap.size}`);

    // 4. Migrar Productos con sus Grupos de Opciones e Ítems (1:N y 1:N)
    const productoIdMap = new Map();
    for (const prod of seeds.productos || []) {
      const localId = localIdMap.get(prod.localId);
      const categoriaId = categoriaIdMap.get(prod.categoriaId);
      if (!localId || !categoriaId) continue;

      const creado = await Producto.create(
        {
          localId,
          categoriaId,
          nombre: prod.nombre,
          descripcion: prod.descripcion || '',
          precio: Number(prod.precio),
          fotografia: prod.fotografia || '',
          tiempoPreparacionMin: prod.tiempoPreparacionMin ?? 5,
          disponibilidad: prod.disponibilidad || 'disponible',
          gruposOpciones: (prod.gruposOpciones || []).map((g) => ({
            nombre: g.nombre,
            obligatorio: Boolean(g.obligatorio),
            tipo: g.tipo || 'unica',
            maxSeleccion: g.maxSeleccion ?? 1,
            opciones: (g.opciones || []).map((o) => ({
              nombre: o.nombre,
              precioAdicional: Number(o.precioAdicional ?? 0)
            }))
          }))
        },
        {
          include: [
            {
              model: GrupoOpcion,
              as: 'gruposOpciones',
              include: [{ model: OpcionItem, as: 'opciones' }]
            }
          ]
        }
      );
      productoIdMap.set(prod.id, creado.id);
    }
    console.log(`Productos migrados: ${productoIdMap.size}`);

    // 5. Migrar Pedidos y sus Detalles (Pedido N:M Producto mediante PedidoDetalle)
    const pedidoIdMap = new Map();
    for (const ped of seeds.pedidos || []) {
      const comensalId = usuarioIdMap.get(ped.comensalId);
      const localId = localIdMap.get(ped.localId);
      if (!comensalId || !localId) continue;

      const detalles = (ped.items || [])
        .filter((item) => productoIdMap.has(item.productoId))
        .map((item) => {
          const cantidad = Number(item.cantidad || 1);
          const subtotal = Number(item.subtotal ?? (Number(item.precioBase || 0) * cantidad));
          const precioUnitario = Number((subtotal / cantidad).toFixed(2));
          return {
            productoId: productoIdMap.get(item.productoId),
            cantidad,
            precioUnitario,
            subtotal,
            opcionesSeleccionadas: item.opcionesSeleccionadas || [],
            nota: item.nota || ''
          };
        });

      const creado = await Pedido.create(
        {
          codigoPedido: ped.codigoPedido,
          comensalId,
          localId,
          total: Number(ped.total),
          horaRecojo: ped.horaRecojo,
          horaRecibido: ped.horaRecibido ?? null,
          horaPreparacion: ped.horaPreparacion ?? null,
          horaListo: ped.horaListo ?? null,
          horaEntrega: ped.horaEntrega ?? null,
          fechaPedido: ped.fechaPedido,
          fechaHoraCreacion: ped.fechaHoraCreacion ? new Date(ped.fechaHoraCreacion) : new Date(),
          estado: ped.estado || 'recibido',
          minutosRestantes: ped.minutosRestantes ?? 0,
          vencido: Boolean(ped.vencido),
          vencidoMinutos: ped.vencidoMinutos ?? 0,
          categoriaRechazo: ped.categoriaRechazo ?? null,
          motivoRechazo: ped.motivoRechazo ?? null,
          motivoCancelacion: ped.motivoCancelacion ?? null,
          calificado: Boolean(ped.calificado),
          detalles
        },
        {
          include: [{ model: PedidoDetalle, as: 'detalles' }]
        }
      );
      pedidoIdMap.set(ped.id, creado.id);
    }
    console.log(`Pedidos migrados: ${pedidoIdMap.size}`);

    // 6. Migrar Valoraciones y Valoraciones de Productos (Valoracion N:M Producto mediante ValoracionProducto)
    let valoracionesCount = 0;
    for (const val of seeds.valoraciones || []) {
      const pedidoId = pedidoIdMap.get(val.pedidoId);
      const comensalId = usuarioIdMap.get(val.comensalId);
      const localId = localIdMap.get(val.localId);
      if (!pedidoId || !comensalId || !localId) continue;

      const productosCalificados = (val.productos || [])
        .filter((p) => productoIdMap.has(p.productoId))
        .map((p) => ({
          productoId: productoIdMap.get(p.productoId),
          puntaje: p.puntaje,
          comentario: p.comentario || ''
        }));

      await Valoracion.create(
        {
          pedidoId,
          comensalId,
          localId,
          puntajeLocal: val.puntajeLocal,
          comentarioLocal: val.comentarioLocal || '',
          fechaCalificacion: val.fechaCalificacion ? new Date(val.fechaCalificacion) : new Date(),
          fechaEditableHasta: val.fechaEditableHasta ? new Date(val.fechaEditableHasta) : null,
          productosCalificados
        },
        {
          include: [{ model: ValoracionProducto, as: 'productosCalificados' }]
        }
      );
      valoracionesCount++;
    }
    console.log(`Valoraciones migradas: ${valoracionesCount}`);
    console.log('Migración completada exitosamente!');
  } catch (err) {
    console.error('Error en la migración:', err);
  } finally {
    await sequelize.close();
  }
}

migrate();
