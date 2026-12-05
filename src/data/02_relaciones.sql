-- Script de relaciones, llaves foráneas e índices (1:1, 1:N y N:M)
-- Definición Sequelize: src/models/relaciones.js

-- Local 1:N Usuario
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS "localId" INTEGER;
ALTER TABLE usuarios
    ADD CONSTRAINT fk_usuarios_local
    FOREIGN KEY ("localId") REFERENCES locales (id)
    ON DELETE SET NULL ON UPDATE CASCADE;
CREATE INDEX IF NOT EXISTS idx_usuarios_local_id ON usuarios ("localId");

-- Local 1:N HorarioAtencion
ALTER TABLE horarios_atencion ADD COLUMN IF NOT EXISTS "localId" INTEGER;
ALTER TABLE horarios_atencion
    ADD CONSTRAINT fk_horarios_local
    FOREIGN KEY ("localId") REFERENCES locales (id)
    ON DELETE CASCADE ON UPDATE CASCADE;
CREATE INDEX IF NOT EXISTS idx_horarios_local_id ON horarios_atencion ("localId");

-- Local 1:N Categoria
ALTER TABLE categorias ADD COLUMN IF NOT EXISTS "localId" INTEGER;
ALTER TABLE categorias
    ADD CONSTRAINT fk_categorias_local
    FOREIGN KEY ("localId") REFERENCES locales (id)
    ON DELETE CASCADE ON UPDATE CASCADE;
CREATE INDEX IF NOT EXISTS idx_categorias_local_id ON categorias ("localId");

-- Local 1:N Producto y Categoria 1:N Producto
ALTER TABLE productos ADD COLUMN IF NOT EXISTS "localId" INTEGER;
ALTER TABLE productos ADD COLUMN IF NOT EXISTS "categoriaId" INTEGER;
ALTER TABLE productos
    ADD CONSTRAINT fk_productos_local
    FOREIGN KEY ("localId") REFERENCES locales (id)
    ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE productos
    ADD CONSTRAINT fk_productos_categoria
    FOREIGN KEY ("categoriaId") REFERENCES categorias (id)
    ON DELETE SET NULL ON UPDATE CASCADE;
CREATE INDEX IF NOT EXISTS idx_productos_local_id ON productos ("localId");
CREATE INDEX IF NOT EXISTS idx_productos_categoria_id ON productos ("categoriaId");

-- Producto 1:N GrupoOpcion
ALTER TABLE grupos_opciones ADD COLUMN IF NOT EXISTS "productoId" INTEGER;
ALTER TABLE grupos_opciones
    ADD CONSTRAINT fk_grupos_opciones_producto
    FOREIGN KEY ("productoId") REFERENCES productos (id)
    ON DELETE CASCADE ON UPDATE CASCADE;
CREATE INDEX IF NOT EXISTS idx_grupos_opciones_producto_id ON grupos_opciones ("productoId");

-- GrupoOpcion 1:N OpcionItem
ALTER TABLE opciones_items ADD COLUMN IF NOT EXISTS "grupoOpcionId" INTEGER;
ALTER TABLE opciones_items
    ADD CONSTRAINT fk_opciones_items_grupo
    FOREIGN KEY ("grupoOpcionId") REFERENCES grupos_opciones (id)
    ON DELETE CASCADE ON UPDATE CASCADE;
CREATE INDEX IF NOT EXISTS idx_opciones_items_grupo_id ON opciones_items ("grupoOpcionId");

-- Usuario 1:N Pedido y Local 1:N Pedido
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS "comensalId" INTEGER;
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS "localId" INTEGER;
ALTER TABLE pedidos
    ADD CONSTRAINT fk_pedidos_comensal
    FOREIGN KEY ("comensalId") REFERENCES usuarios (id)
    ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE pedidos
    ADD CONSTRAINT fk_pedidos_local
    FOREIGN KEY ("localId") REFERENCES locales (id)
    ON DELETE SET NULL ON UPDATE CASCADE;
CREATE INDEX IF NOT EXISTS idx_pedidos_comensal_id ON pedidos ("comensalId");
CREATE INDEX IF NOT EXISTS idx_pedidos_local_id ON pedidos ("localId");

-- Pedido N:M Producto (mediante pedido_detalles)
ALTER TABLE pedido_detalles ADD COLUMN IF NOT EXISTS "pedidoId" INTEGER;
ALTER TABLE pedido_detalles ADD COLUMN IF NOT EXISTS "productoId" INTEGER;
ALTER TABLE pedido_detalles
    ADD CONSTRAINT fk_pedido_detalles_pedido
    FOREIGN KEY ("pedidoId") REFERENCES pedidos (id)
    ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE pedido_detalles
    ADD CONSTRAINT fk_pedido_detalles_producto
    FOREIGN KEY ("productoId") REFERENCES productos (id)
    ON DELETE SET NULL ON UPDATE CASCADE;
CREATE INDEX IF NOT EXISTS idx_pedido_detalles_pedido_id ON pedido_detalles ("pedidoId");
CREATE INDEX IF NOT EXISTS idx_pedido_detalles_producto_id ON pedido_detalles ("productoId");

-- Pedido 1:1 Valoracion, Usuario 1:N Valoracion, Local 1:N Valoracion
ALTER TABLE valoraciones ADD COLUMN IF NOT EXISTS "pedidoId" INTEGER UNIQUE;
ALTER TABLE valoraciones ADD COLUMN IF NOT EXISTS "comensalId" INTEGER;
ALTER TABLE valoraciones ADD COLUMN IF NOT EXISTS "localId" INTEGER;
ALTER TABLE valoraciones
    ADD CONSTRAINT fk_valoraciones_pedido
    FOREIGN KEY ("pedidoId") REFERENCES pedidos (id)
    ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE valoraciones
    ADD CONSTRAINT fk_valoraciones_comensal
    FOREIGN KEY ("comensalId") REFERENCES usuarios (id)
    ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE valoraciones
    ADD CONSTRAINT fk_valoraciones_local
    FOREIGN KEY ("localId") REFERENCES locales (id)
    ON DELETE SET NULL ON UPDATE CASCADE;
CREATE INDEX IF NOT EXISTS idx_valoraciones_local_id ON valoraciones ("localId");
CREATE INDEX IF NOT EXISTS idx_valoraciones_comensal_id ON valoraciones ("comensalId");

-- Valoracion N:M Producto (mediante valoracion_productos)
ALTER TABLE valoracion_productos ADD COLUMN IF NOT EXISTS "valoracionId" INTEGER;
ALTER TABLE valoracion_productos ADD COLUMN IF NOT EXISTS "productoId" INTEGER;
ALTER TABLE valoracion_productos
    ADD CONSTRAINT fk_valoracion_productos_valoracion
    FOREIGN KEY ("valoracionId") REFERENCES valoraciones (id)
    ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE valoracion_productos
    ADD CONSTRAINT fk_valoracion_productos_producto
    FOREIGN KEY ("productoId") REFERENCES productos (id)
    ON DELETE SET NULL ON UPDATE CASCADE;
CREATE INDEX IF NOT EXISTS idx_valoracion_productos_valoracion_id ON valoracion_productos ("valoracionId");
CREATE INDEX IF NOT EXISTS idx_valoracion_productos_producto_id ON valoracion_productos ("productoId");
