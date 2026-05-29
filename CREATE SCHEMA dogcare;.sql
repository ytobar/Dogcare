CREATE SCHEMA dogcare;


CREATE TABLE dogcare.users (id SERIAL PRIMARY KEY,
                                      name VARCHAR(100) NOT NULL,
                                                        email VARCHAR(100) UNIQUE NOT NULL,
                                                                                  password TEXT NOT NULL,
                                                                                                role VARCHAR(20) NOT NULL CHECK (role IN ('cliente',
                                                                                                                                          'veterinario',
                                                                                                                                          'cuidador',
                                                                                                                                          'admin')), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);


CREATE TABLE dogcare.pets
  (id SERIAL PRIMARY KEY,
             name VARCHAR(100) NOT NULL,
                               breed VARCHAR(100),
                                     age INT CHECK (age >= 0), weight DECIMAL CHECK (weight > 0), photo TEXT, owner_id INT, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
   FOREIGN KEY (owner_id) REFERENCES dogcare.users(id) ON DELETE CASCADE);


CREATE TABLE dogcare.appointments
  (id SERIAL PRIMARY KEY,
             pet_id INT NOT NULL,
                        user_id INT NOT NULL,
                                    service_type VARCHAR(50) NOT NULL,
                                                             appointment_date TIMESTAMP NOT NULL,
                                                                                        status VARCHAR(20) DEFAULT 'pendiente',
                                                                                                                   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
   FOREIGN KEY (pet_id) REFERENCES dogcare.pets(id) ON DELETE CASCADE,
   FOREIGN KEY (user_id) REFERENCES dogcare.users(id) ON DELETE CASCADE);


CREATE TABLE dogcare.notifications
  (id SERIAL PRIMARY KEY,
             user_id INT NOT NULL,
                         message TEXT NOT NULL,
                                      type VARCHAR(50),
                                           is_read BOOLEAN DEFAULT FALSE,
                                                                   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
   FOREIGN KEY (user_id) REFERENCES dogcare.users(id) ON DELETE CASCADE);


CREATE TABLE dogcare.products (id SERIAL PRIMARY KEY,
                                         name VARCHAR(100) NOT NULL,
                                                           description TEXT, price DECIMAL NOT NULL CHECK (price > 0), stock INT NOT NULL CHECK (stock >= 0), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);


CREATE TABLE dogcare.orders (id SERIAL PRIMARY KEY,
                                       user_id INT NOT NULL,
                                                   total DECIMAL NOT NULL,
                                                                 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                             FOREIGN KEY (user_id) REFERENCES dogcare.users(id));


CREATE TABLE dogcare.order_items
  (id SERIAL PRIMARY KEY,
             order_id INT, product_id INT, quantity INT NOT NULL CHECK (quantity > 0), price DECIMAL NOT NULL,
   FOREIGN KEY (order_id) REFERENCES dogcare.orders(id) ON DELETE CASCADE,
   FOREIGN KEY (product_id) REFERENCES dogcare.products(id));


ALTER TABLE dogcare.users ADD COLUMN is_verified BOOLEAN DEFAULT FALSE,
                                                                 ADD COLUMN verification_code VARCHAR(6),
                                                                                              ADD COLUMN login_attempts INTEGER DEFAULT 0;


UPDATE dogcare.users
SET is_verified = True
WHERE email = 'juan@test.com';


UPDATE dogcare.users
SET login_attempts = 0
WHERE email = 'juan@test.com';


SELECT *
FROM pets
WHERE user_id = $1; -- Esto falla si no hay tabla "pets" pública


ALTER TABLE dogcare.orders ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'pendiente';

-- Actualizar pedidos existentes

UPDATE dogcare.orders
SET status = 'pendiente'
WHERE status IS NULL;

-- Ver los usuarios a eliminar

SELECT id,
       name,
       email,
       role
FROM dogcare.users
WHERE id IN (1,
             3,
             5)
  OR email IN ('juan@dotcare.com',
               'veterinario@dotcare.com',
               'Bestia@gmail.com');

-- Eliminar usuario con id = 1 (juan@dotcare.com)
-- Eliminar por email

DELETE
FROM dogcare.users
WHERE email IN ('juan@dotcare.com',
                'veterinario@dotcare.com',
                'Bestia@gmail.com');

-- Ver los usuarios que quedan

SELECT id,
       name,
       email,
       role,
       created_at
FROM dogcare.users
ORDER BY id;

-- Reiniciar la secuencia de IDs

ALTER SEQUENCE dogcare.users_id_seq RESTART WITH 1;

-- Actualizar los IDs para que queden consecutivos
-- Primero, crear una tabla temporal

CREATE TEMP TABLE temp_users AS
SELECT name,
       email,
       password,
       role,
       is_verified,
       created_at,
       login_attempts
FROM dogcare.users
ORDER BY id;

-- Limpiar la tabla original

TRUNCATE dogcare.users RESTART IDENTITY;

-- Insertar los datos con nuevos IDs consecutivos

INSERT INTO dogcare.users (name, email, password, role, is_verified, created_at, login_attempts)
SELECT name,
       email,
       password,
       role,
       is_verified,
       created_at,
       login_attempts
FROM temp_users
ORDER BY created_at;

-- Eliminar tabla temporal

DROP TABLE temp_users;

-- Ver usuarios con IDs consecutivos

SELECT id,
       name,
       email,
       role,
       created_at
FROM dogcare.users
ORDER BY id;


ALTER TABLE dogcare.users ADD COLUMN IF NOT EXISTS phone VARCHAR(20);


SELECT *
FROM dogcare.users
LIMIT 1;


ALTER TABLE dogcare.appointments ADD COLUMN IF NOT EXISTS veterinario_id INT;

-- Agregar foreign key

ALTER TABLE dogcare.appointments ADD CONSTRAINT fk_veterinario
FOREIGN KEY (veterinario_id) REFERENCES dogcare.users(id);

-- Agregar columnas faltantes a la tabla pets

ALTER TABLE dogcare.pets ADD COLUMN IF NOT EXISTS birth_date DATE;


ALTER TABLE dogcare.pets ADD COLUMN IF NOT EXISTS color VARCHAR(50);


ALTER TABLE dogcare.pets ADD COLUMN IF NOT EXISTS allergies TEXT;


ALTER TABLE dogcare.pets ADD COLUMN IF NOT EXISTS neutered BOOLEAN DEFAULT FALSE;


ALTER TABLE dogcare.pets ADD COLUMN IF NOT EXISTS microchip VARCHAR(50);

-- Verificar la estructura actualizada

SELECT column_name,
       data_type
FROM information_schema.columns
WHERE table_name = 'pets'
  AND table_schema = 'dogcare'
ORDER BY ordinal_position;

-- 1. Verificar que hay un veterinario en la base de datos

SELECT id,
       name,
       email,
       role
FROM dogcare.users
WHERE role = 'veterinario';

-- 2. Ver la cita que creaste (usa el nombre correcto: veterinario_id)

SELECT id,
       pet_id,
       user_id,
       service_type,
       appointment_date,
       veterinario_id
FROM dogcare.appointments
ORDER BY id DESC
LIMIT 5;

-- 3. Asignar un veterinario a la cita (usando veterinario_id, no veterinarian_id)

UPDATE dogcare.appointments
SET veterinario_id =
  (SELECT id
   FROM dogcare.users
   WHERE role = 'veterinario'
   LIMIT 1)
WHERE veterinario_id IS NULL
  AND service_type = 'veterinaria';

-- 4. Verificar que se actualizó correctamente

SELECT a.id,
       a.service_type,
       a.veterinario_id,
       u.name as vet_name
FROM dogcare.appointments a
LEFT JOIN dogcare.users u ON a.veterinario_id = u.id
WHERE a.service_type = 'veterinaria'
ORDER BY a.id DESC;

-- Asignar un veterinario a las citas que no tienen

UPDATE dogcare.appointments
SET veterinario_id =
  (SELECT id
   FROM dogcare.users
   WHERE role = 'veterinario'
   LIMIT 1)
WHERE veterinario_id IS NULL
  AND service_type = 'veterinaria';


SELECT *
FROM dogcare.appointments;


UPDATE dogcare.appointments
SET veterinario_id =
  (SELECT id
   FROM dogcare.users
   WHERE role = 'veterinario'
   LIMIT 1)
WHERE veterinario_id IS NULL
  AND service_type = 'veterinaria';


SELECT id,
       name,
       role
FROM dogcare.users
WHERE role = 'veterinario';


SELECT id,
       pet_id,
       appointment_date,
       status,
       veterinario_id
FROM dogcare.appointments
WHERE appointment_date = '2026-04-26 22:00:00';


SELECT id,
       name,
       role
FROM dogcare.users
WHERE id = 3;


SELECT id,
       name,
       role
FROM dogcare.users
WHERE role = 'veterinario'
ORDER BY id;

-- Ver TODOS los usuarios (sin filtros)

SELECT *
FROM dogcare.users;


UPDATE dogcare.appointments
SET status = 'confirmada'
WHERE id = 1;


SELECT id,
       pet_id,
       appointment_date,
       status,
       veterinario_id
FROM dogcare.appointments
WHERE appointment_date = '2026-04-26 22:00:00';

-- Ver todas las citas con sus veterinarios

SELECT a.id,
       a.service_type,
       a.appointment_date,
       a.veterinario_id,
       u.name as vet_name,
       u2.name as client_name
FROM dogcare.appointments a
LEFT JOIN dogcare.users u ON a.veterinario_id = u.id
LEFT JOIN dogcare.users u2 ON a.user_id = u2.id
ORDER BY a.id DESC;

-- Reemplaza 3 con el ID del veterinario que obtuviste

UPDATE dogcare.appointments
SET veterinario_id = 3
WHERE veterinario_id IS NULL
  AND service_type = 'veterinaria';

-- 1. Ver el ID del veterinario que existe

SELECT id,
       name,
       email
FROM dogcare.users
WHERE role = 'veterinario';

-- 2. Actualizar la cita (reemplaza X con el ID del veterinario)

UPDATE dogcare.appointments
SET veterinario_id = X
WHERE veterinario_id IS NULL
  AND service_type = 'veterinaria';

-- Ejemplo: si el veterinario tiene id = 3

UPDATE dogcare.appointments
SET veterinario_id = 3
WHERE veterinario_id IS NULL
  AND service_type = 'veterinaria';


ALTER TABLE dogcare.appointments ADD COLUMN IF NOT EXISTS veterinario_id INTEGER REFERENCES dogcare.users(id);


SELECT id,
       name,
       email,
       role
FROM dogcare.users
WHERE email = 'anderson@dogcare.com';


ALTER TABLE dogcare.users ADD COLUMN IF NOT EXISTS address TEXT;

-- Crear tabla de disponibilidad del cuidador

CREATE TABLE IF NOT EXISTS dogcare.cuidador_disponibilidad (id SERIAL PRIMARY KEY,
                                                                      cuidador_id INTEGER REFERENCES dogcare.users(id) UNIQUE,
                                                                                                                       dias JSONB,
                                                                                                                            created_at TIMESTAMP DEFAULT NOW(),
                                                                                                                                                         updated_at TIMESTAMP DEFAULT NOW());

-- Verificar que se creó

SELECT *
FROM dogcare.cuidador_disponibilidad;


CREATE TABLE IF NOT EXISTS dogcare.guias (id SERIAL PRIMARY KEY,
                                                    veterinario_id INTEGER REFERENCES dogcare.users(id),
                                                                                      titulo VARCHAR(200) NOT NULL,
                                                                                                          descripcion TEXT, contenido TEXT, publicada BOOLEAN DEFAULT false,
                                                                                                                                                                      created_at TIMESTAMP DEFAULT NOW(),
                                                                                                                                                                                                   updated_at TIMESTAMP DEFAULT NOW());


SELECT id,
       name,
       email,
       role
FROM dogcare.users
WHERE email = 'admin@dogcare.com';

-- Crear tabla de configuración general

CREATE TABLE IF NOT EXISTS dogcare.configuracion (id SERIAL PRIMARY KEY,
                                                            nombre_app VARCHAR(100) DEFAULT 'DogCare',
                                                                                            email_contacto VARCHAR(100) DEFAULT 'info@dogcare.com',
                                                                                                                                telefono_contacto VARCHAR(50) DEFAULT '+57 300 123 4567',
                                                                                                                                                                      direccion VARCHAR(255) DEFAULT 'Calle 123 #45-67, Bogotá',
                                                                                                                                                                                                     horario_atencion VARCHAR(100) DEFAULT 'Lun-Vie 9am-6pm',
                                                                                                                                                                                                                                           tiempo_cancelacion_horas INTEGER DEFAULT 24,
                                                                                                                                                                                                                                                                                    porcentaje_reembolso INTEGER DEFAULT 50,
                                                                                                                                                                                                                                                                                                                         notificaciones_email BOOLEAN DEFAULT true,
                                                                                                                                                                                                                                                                                                                                                              notificaciones_sms BOOLEAN DEFAULT false,
                                                                                                                                                                                                                                                                                                                                                                                                 updated_at TIMESTAMP DEFAULT NOW());

-- Insertar configuración por defecto si no existe

INSERT INTO dogcare.configuracion (id, nombre_app, email_contacto, telefono_contacto, direccion, horario_atencion, tiempo_cancelacion_horas, porcentaje_reembolso, notificaciones_email, notificaciones_sms)
SELECT 1,
       'DogCare',
       'info@dogcare.com',
       '+57 300 123 4567',
       'Calle 123 #45-67, Bogotá',
       'Lun-Vie 9am-6pm',
       24,
       50,
       true,
       false
WHERE NOT EXISTS
    (SELECT 1
     FROM dogcare.configuracion
     WHERE id = 1);

-- Crear tabla de mensajes

CREATE TABLE IF NOT EXISTS dogcare.mensajes (id SERIAL PRIMARY KEY,
                                                       remitente_id INTEGER REFERENCES dogcare.users(id),
                                                                                       destinatario_id INTEGER REFERENCES dogcare.users(id),
                                                                                                                          asunto VARCHAR(200) NOT NULL,
                                                                                                                                              mensaje TEXT NOT NULL,
                                                                                                                                                           leido BOOLEAN DEFAULT false,
                                                                                                                                                                                 remitente_eliminado BOOLEAN DEFAULT false,
                                                                                                                                                                                                                     destinatario_eliminado BOOLEAN DEFAULT false,
                                                                                                                                                                                                                                                            created_at TIMESTAMP DEFAULT NOW(),
                                                                                                                                                                                                                                                                                         updated_at TIMESTAMP DEFAULT NOW());

-- Crear índice para búsquedas más rápidas

CREATE INDEX IF NOT EXISTS idx_mensajes_remitente ON dogcare.mensajes(remitente_id);


CREATE INDEX IF NOT EXISTS idx_mensajes_destinatario ON dogcare.mensajes(destinatario_id);


CREATE INDEX IF NOT EXISTS idx_mensajes_leido ON dogcare.mensajes(leido);


ALTER TABLE dogcare.products ADD COLUMN IF NOT EXISTS image_url TEXT;


ALTER TABLE dogcare.products ADD COLUMN IF NOT EXISTS category VARCHAR(50) DEFAULT 'general';


SELECT column_name,
       data_type
FROM information_schema.columns
WHERE table_schema = 'dogcare'
  AND table_name = 'products'
ORDER BY ordinal_position;


SELECT id,
       name,
       category
FROM dogcare.products
WHERE name = 'Collar Antipulgas';


SELECT id,
       user_id,
       message,
       type,
       is_read,
       created_at
FROM dogcare.notifications
ORDER BY created_at DESC
LIMIT 20;


SELECT *
FROM dogcare.notifications;


SELECT column_name,
       data_type,
       is_nullable
FROM information_schema.columns
WHERE table_name = 'notifications'
  AND table_schema = 'dogcare'
ORDER BY ordinal_position;


ALTER TABLE dogcare.notifications ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}';


SELECT id,
       user_id,
       message,
       type,
       created_at
FROM dogcare.notifications
ORDER BY created_at DESC
LIMIT 10;


ALTER TABLE dogcare.users ADD COLUMN IF NOT EXISTS avatar TEXT DEFAULT 'https://randomuser.me/api/portraits/men/32.jpg';

-- Ver el estado actual del admin

SELECT id,
       email,
       role,
       login_attempts,
       is_verified
FROM dogcare.users
WHERE email = 'admin@dogcare.com';

-- Reiniciar los intentos fallidos a 0

UPDATE dogcare.users
SET login_attempts = 0
WHERE email = 'admin@dogcare.com';

-- Verificar que se actualizó

SELECT id,
       email,
       role,
       login_attempts
FROM dogcare.users
WHERE email = 'admin@dogcare.com';


UPDATE dogcare.users
SET avatar = 'https://randomuser.me/api/portraits/men/32.jpg'
WHERE email = 'admin@dogcare.com';


SELECT id,
       name,
       email,
       avatar
FROM dogcare.users
WHERE email = 'yerson@dogcare.com';

-- Usa la URL de la foto que tienes actualmente

UPDATE dogcare.users
SET avatar = 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=150&h=150&fit=crop'
WHERE email = 'yerson@dogcare.com';


SELECT id,
       name,
       email,
       LEFT(avatar, 100)
FROM dogcare.users
WHERE email = 'yerson@dogcare.com';


SELECT id,
       name,
       email,
       avatar
FROM dogcare.users
WHERE email = 'yerson@dogcare.com';

-- Verifica que el avatar existe

SELECT id,
       name,
       email,
       CASE
           WHEN avatar IS NULL THEN 'NULL'
           WHEN avatar LIKE 'data:image%' THEN 'BASE64 (imagen)'
           ELSE 'URL'
       END as tipo_avatar,
       LEFT(avatar, 50) as preview
FROM dogcare.users
WHERE role = 'veterinario';


SELECT id,
       name,
       email,
       LEFT(avatar, 100) as avatar_preview
FROM dogcare.users
WHERE email = 'yerson@dogcare.com';


CREATE TABLE IF NOT EXISTS dogcare.resenas (id SERIAL PRIMARY KEY,
                                                      appointment_id INTEGER REFERENCES dogcare.appointments(id),
                                                                                        cliente_id INTEGER REFERENCES dogcare.users(id),
                                                                                                                      veterinario_id INTEGER REFERENCES dogcare.users(id),
                                                                                                                                                        calificacion INTEGER CHECK (calificacion >= 1
                                                                                                                                                                                    AND calificacion <= 5), comentario TEXT, created_at TIMESTAMP DEFAULT NOW());


DROP TABLE IF EXISTS dogcare.resenas;

-- Ejecuta esto en tu base de datos y copia el resultado:

SELECT column_name,
       data_type,
       is_nullable
FROM information_schema.columns
WHERE table_name = 'resenas'
ORDER BY ordinal_position;

-- Ver las columnas actuales de la tabla (con esquema)

SELECT column_name,
       data_type,
       is_nullable
FROM information_schema.columns
WHERE table_schema = 'dogcare'
  AND table_name = 'resenas'
ORDER BY ordinal_position;

-- Agregar columna cuidador_id

ALTER TABLE dogcare.resenas ADD COLUMN cuidador_id INTEGER REFERENCES dogcare.users(id) ON
DELETE CASCADE;

-- Agregar columna leida (para marcar como leída)

ALTER TABLE dogcare.resenas ADD COLUMN leida BOOLEAN DEFAULT false;

-- Agregar columna respuesta

ALTER TABLE dogcare.resenas ADD COLUMN respuesta TEXT;

-- Agregar columna fecha_respuesta

ALTER TABLE dogcare.resenas ADD COLUMN fecha_respuesta TIMESTAMP;

-- Agregar columna aprobada (si no existe)

ALTER TABLE dogcare.resenas ADD COLUMN aprobada BOOLEAN DEFAULT true;

-- Crear índices

CREATE INDEX IF NOT EXISTS idx_resenas_cuidador ON dogcare.resenas(cuidador_id);


CREATE INDEX IF NOT EXISTS idx_resenas_leida ON dogcare.resenas(leida);


SELECT *
FROM dogcare.servicios_cuidador;


ALTER TABLE dogcare.appointments ADD COLUMN IF NOT EXISTS reembolsado BOOLEAN DEFAULT false;


ALTER TABLE dogcare.appointments ADD COLUMN IF NOT EXISTS fecha_reembolso TIMESTAMP;

-- Agregar columna estado_pedido a la tabla orders

ALTER TABLE dogcare.orders ADD COLUMN IF NOT EXISTS estado_pedido VARCHAR(50) DEFAULT 'pendiente';

-- Agregar columna para seguimiento

ALTER TABLE dogcare.orders ADD COLUMN IF NOT EXISTS seguimiento TEXT;

-- Agregar columna fecha_estimada_entrega

ALTER TABLE dogcare.orders ADD COLUMN IF NOT EXISTS fecha_estimada_entrega DATE;

-- Agregar columna para historial de estados

ALTER TABLE dogcare.orders ADD COLUMN IF NOT EXISTS historial_estados JSONB DEFAULT '[]';

-- Agregar columna para la última actualización de estado

ALTER TABLE dogcare.orders ADD COLUMN IF NOT EXISTS fecha_ultimo_cambio_estado TIMESTAMP DEFAULT NOW();

-- Agregar columna para la fecha de creación del pedido (si no existe)

ALTER TABLE dogcare.orders ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT NOW();

-- Ver todas las columnas de la tabla orders

SELECT column_name,
       data_type
FROM information_schema.columns
WHERE table_name = 'orders'
ORDER BY ordinal_position;


ALTER TABLE dogcare.orders ADD COLUMN IF NOT EXISTS numero_pedido VARCHAR(50);


UPDATE dogcare.orders
SET numero_pedido = CONCAT('DOG-', LPAD(id::TEXT, 6, '0'))
WHERE numero_pedido IS NULL;


SELECT id,
       total
FROM dogcare.orders
ORDER BY id;

-- Crear tabla de mensajes de chat

CREATE TABLE IF NOT EXISTS dogcare.mensajes_chat (id SERIAL PRIMARY KEY,
                                                            from_user_id INTEGER REFERENCES dogcare.users(id),
                                                                                            to_user_id INTEGER REFERENCES dogcare.users(id),
                                                                                                                          message TEXT NOT NULL,
                                                                                                                                       from_name VARCHAR(100),
                                                                                                                                                 from_role VARCHAR(50),
                                                                                                                                                           leido BOOLEAN DEFAULT false,
                                                                                                                                                                                 created_at TIMESTAMP DEFAULT NOW());

-- Crear índices

CREATE INDEX IF NOT EXISTS idx_mensajes_chat_from ON dogcare.mensajes_chat(from_user_id);


CREATE INDEX IF NOT EXISTS idx_mensajes_chat_to ON dogcare.mensajes_chat(to_user_id);


CREATE INDEX IF NOT EXISTS idx_mensajes_chat_created ON dogcare.mensajes_chat(created_at);