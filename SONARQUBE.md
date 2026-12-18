# Análisis de calidad con SonarQube (local)

Esta guía explica cómo conectar la API de notas con el SonarQube que corre en tu equipo.

## Puertos

- **SonarQube en el navegador:** `http://localhost:9001`. El puerto 9000 de tu equipo lo usa Portainer, por eso SonarQube se publica en el 9001.
- **Dentro de Docker:** Jenkins llega a SonarQube por `http://sonarqube:9001` en la red compartida. En el Compose de Jenkins, `SONAR_WEB_PORT=9001` y la publicación es `127.0.0.1:9001:9001`.
- **Webhook:** SonarQube avisa a Jenkins en `http://jenkins:8080/sonarqube-webhook/`.

## Clave del proyecto

La clave tiene que coincidir con `sonar-project.properties`:

```
sonar.projectKey=calculadora-notas
```

Crea el proyecto en SonarQube con esa misma clave.

## Pasos

1. **Validación de webhooks locales.** En *Administration > Configuration > General settings > Security*, desactiva *Enable local webhooks validation*. Sin esto, SonarQube rechaza el webhook con «Invalid URL: loopback…». Solo es aceptable en un equipo de pruebas.
2. **Proyecto.** En *Projects > Create project > Local project*: nombre `API de notas`, clave `calculadora-notas`, rama `main`. En el código nuevo, usa la configuración global.
3. **Token.** En tu avatar, *My Account > Security*: genera un token de tipo *Global Analysis Token* llamado `jenkins`. Solo se muestra una vez: guárdalo en tu gestor de contraseñas.
4. **Webhook.** En *Administration > Configuration > Webhooks > Create*: nombre `jenkins`, URL `http://jenkins:8080/sonarqube-webhook/`.
5. **Jenkins** (`http://localhost:8080`):
   - *Manage Jenkins > Credentials*: credencial de tipo *Secret text* con el token, ID `sonar-token`.
   - *Manage Jenkins > System > SonarQube servers*: nombre `sonarqube`, URL `http://sonarqube:9001`, credencial `sonar-token`.
   - *Manage Jenkins > Tools > SonarQube Scanner installations*: nombre `sonar-scanner`, con *Install automatically*.
6. **Comprobación.** Lanza el pipeline. En la etapa Quality Gate debe aparecer *Quality Gate passed*. Si se queda esperando, revisa el webhook (paso 4) y su columna *Last delivery*.

Desde el contenedor de Jenkins, `docker exec jenkins curl -fsS http://sonarqube:9001/api/system/status` permite comprobar la conexión. El campo `status` vale `UP` cuando el servidor está listo.

## Si algo falla

| Síntoma | Causa probable |
| --- | --- |
| `Invalid URL: loopback…` al crear el webhook | Falta el paso 1 |
| El Quality Gate espera 5 minutos y aborta | El webhook no llega: URL o barra final incorrectas |
| `Not authorized` / 401 | Token caducado o mal copiado en `sonar-token` |
| `Project not found` | La clave del proyecto no es `calculadora-notas` |
| `coverage/lcov.info` no encontrado | Ejecuta `npm test` antes del análisis |
