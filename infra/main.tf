terraform {
  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
      version = "~> 3.6.2"
    }
  }
}

provider "docker" {}

resource "docker_image" "api" {
  name         = "notas-terraform-anexo:local"
  keep_locally = true

  build {
    context = abspath("${path.module}/..")
  }
}

resource "docker_container" "api" {
  name  = "notas-terraform-anexo"
  image = docker_image.api.image_id

  ports {
    internal = 3000
    external = var.puerto
    ip       = "127.0.0.1"
  }
}

output "url" {
  value = "http://127.0.0.1:${var.puerto}/"
}
