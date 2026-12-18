variable "puerto" {
  description = "Puerto local publicado para la API de notas."
  type        = number
  default     = 13000

  validation {
    condition     = var.puerto >= 1024 && var.puerto <= 65535 && floor(var.puerto) == var.puerto
    error_message = "El puerto debe ser un entero entre 1024 y 65535."
  }
}
