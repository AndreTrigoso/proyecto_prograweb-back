import Local from './local.js';
import HorarioAtencion from './horarioAtencion.js';
import Usuario from './usuario.js';
import Categoria from './categoria.js';
import Producto from './producto.js';
import GrupoOpcion from './grupoOpcion.js';
import OpcionItem from './opcionItem.js';
import Pedido from './pedido.js';
import PedidoDetalle from './pedidoDetalle.js';
import Valoracion from './valoracion.js';
import ValoracionProducto from './valoracionProducto.js';

// =========================================================================
// RELACIONES 1 A MUCHOS (1:N)
// =========================================================================

// Local 1 --- N Usuario (encargados vinculados a un local; nullable para comensales/admins)
Local.hasMany(Usuario, { foreignKey: { name: 'localId', allowNull: true }, as: 'encargados' });
Usuario.belongsTo(Local, { foreignKey: { name: 'localId', allowNull: true }, as: 'local' });

// Local 1 --- N HorarioAtencion
Local.hasMany(HorarioAtencion, { foreignKey: 'localId', as: 'horarioAtencion', onDelete: 'CASCADE' });
HorarioAtencion.belongsTo(Local, { foreignKey: 'localId', as: 'local', onDelete: 'CASCADE' });

// Local 1 --- N Categoria
Local.hasMany(Categoria, { foreignKey: 'localId', as: 'categorias', onDelete: 'CASCADE' });
Categoria.belongsTo(Local, { foreignKey: 'localId', as: 'local', onDelete: 'CASCADE' });

// Local 1 --- N Producto
Local.hasMany(Producto, { foreignKey: 'localId', as: 'productos', onDelete: 'CASCADE' });
Producto.belongsTo(Local, { foreignKey: 'localId', as: 'local', onDelete: 'CASCADE' });

// Categoria 1 --- N Producto
Categoria.hasMany(Producto, { foreignKey: 'categoriaId', as: 'productos' });
Producto.belongsTo(Categoria, { foreignKey: 'categoriaId', as: 'categoria' });

// Producto 1 --- N GrupoOpcion
Producto.hasMany(GrupoOpcion, { foreignKey: 'productoId', as: 'gruposOpciones', onDelete: 'CASCADE' });
GrupoOpcion.belongsTo(Producto, { foreignKey: 'productoId', as: 'producto', onDelete: 'CASCADE' });

// GrupoOpcion 1 --- N OpcionItem
GrupoOpcion.hasMany(OpcionItem, { foreignKey: 'grupoOpcionId', as: 'opciones', onDelete: 'CASCADE' });
OpcionItem.belongsTo(GrupoOpcion, { foreignKey: 'grupoOpcionId', as: 'grupoOpcion', onDelete: 'CASCADE' });

// Usuario (comensal) 1 --- N Pedido
Usuario.hasMany(Pedido, { foreignKey: 'comensalId', as: 'pedidos' });
Pedido.belongsTo(Usuario, { foreignKey: 'comensalId', as: 'comensal' });

// Local 1 --- N Pedido
Local.hasMany(Pedido, { foreignKey: 'localId', as: 'pedidos' });
Pedido.belongsTo(Local, { foreignKey: 'localId', as: 'local' });

// Pedido 1 --- N PedidoDetalle
Pedido.hasMany(PedidoDetalle, { foreignKey: 'pedidoId', as: 'detalles', onDelete: 'CASCADE' });
PedidoDetalle.belongsTo(Pedido, { foreignKey: 'pedidoId', as: 'pedido', onDelete: 'CASCADE' });

// Producto 1 --- N PedidoDetalle
Producto.hasMany(PedidoDetalle, { foreignKey: 'productoId', as: 'pedidoDetalles' });
PedidoDetalle.belongsTo(Producto, { foreignKey: 'productoId', as: 'producto' });

// Usuario (comensal) 1 --- N Valoracion
Usuario.hasMany(Valoracion, { foreignKey: 'comensalId', as: 'valoraciones' });
Valoracion.belongsTo(Usuario, { foreignKey: 'comensalId', as: 'comensal' });

// Local 1 --- N Valoracion
Local.hasMany(Valoracion, { foreignKey: 'localId', as: 'valoraciones' });
Valoracion.belongsTo(Local, { foreignKey: 'localId', as: 'local' });

// Valoracion 1 --- N ValoracionProducto
Valoracion.hasMany(ValoracionProducto, { foreignKey: 'valoracionId', as: 'productosCalificados', onDelete: 'CASCADE' });
ValoracionProducto.belongsTo(Valoracion, { foreignKey: 'valoracionId', as: 'valoracion', onDelete: 'CASCADE' });

// Producto 1 --- N ValoracionProducto
Producto.hasMany(ValoracionProducto, { foreignKey: 'productoId', as: 'valoracionesProducto' });
ValoracionProducto.belongsTo(Producto, { foreignKey: 'productoId', as: 'producto' });

// =========================================================================
// RELACIÓN 1 A 1 (1:1)
// =========================================================================

// Pedido 1 --- 1 Valoracion (un pedido entregado tiene como máximo una valoración)
Pedido.hasOne(Valoracion, { foreignKey: { name: 'pedidoId', unique: true }, as: 'valoracion' });
Valoracion.belongsTo(Pedido, { foreignKey: { name: 'pedidoId', unique: true }, as: 'pedido' });

// =========================================================================
// RELACIONES MUCHOS A MUCHOS (N:M)
// =========================================================================

// Pedido N --- M Producto (a través de PedidoDetalle)
Pedido.belongsToMany(Producto, {
  through: { model: PedidoDetalle, unique: false },
  foreignKey: 'pedidoId',
  otherKey: 'productoId',
  as: 'productos'
});
Producto.belongsToMany(Pedido, {
  through: { model: PedidoDetalle, unique: false },
  foreignKey: 'productoId',
  otherKey: 'pedidoId',
  as: 'pedidos'
});

// Valoracion N --- M Producto (a través de ValoracionProducto)
Valoracion.belongsToMany(Producto, {
  through: { model: ValoracionProducto, unique: false },
  foreignKey: 'valoracionId',
  otherKey: 'productoId',
  as: 'productos'
});
Producto.belongsToMany(Valoracion, {
  through: { model: ValoracionProducto, unique: false },
  foreignKey: 'productoId',
  otherKey: 'valoracionId',
  as: 'valoraciones'
});

export {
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
};
