# Terraform con Docker local

Esta práctica opcional construye la imagen de la API con el Dockerfile del proyecto y crea un contenedor local. No forma parte de los pipelines de Jenkins ni de GitHub Actions.

Requisitos: Terraform, Docker activo y permisos para usarlo. Desde esta carpeta:

```sh
terraform init
terraform fmt -check
terraform validate
terraform plan -out=plan-local
terraform apply plan-local
curl 'http://127.0.0.1:13000/media?notas=6,8'
terraform plan -var='puerto=13001' -out=plan-cambio
terraform apply plan-cambio
curl 'http://127.0.0.1:13001/media?notas=6,8'
terraform destroy -var='puerto=13001'
```

Comprueba que los puertos estén libres. El puerto interno es 3000 y solo se publica en la interfaz local. Cambiar el puerto externo sustituye el contenedor. La imagen se reconstruye si cambian el Dockerfile, los ficheros de dependencias o `src/`. `destroy` deja la imagen local por `keep_locally = true`. El estado puede contener datos sensibles: no se versiona; sí se versiona `.terraform.lock.hcl`. Los planes guardados pueden contener datos sensibles; bórralos tras la práctica y no los subas. Esta práctica local no aplica controles de producción como límites de recursos o reinicio automático.
