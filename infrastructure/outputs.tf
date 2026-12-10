output "web_base_url" {
  value = local.hostname
}

output "container_domain_name" {
  value = local.container_domain_name
}

output "database_host" {
  value = data.scaleway_rdb_instance.db_instance.endpoint_ip
}

output "database_port" {
  value = data.scaleway_rdb_instance.db_instance.endpoint_port
}

output "database_user" {
  value = local.database_user
}

output "database_name" {
  value = local.database_name
}

output "database_url" {
  value     = local.database_url
  sensitive = true
}

output "migrations_database_url" {
  value     = local.migrations_database_url
  sensitive = true
}

output "database_certificate" {
  value = data.scaleway_rdb_instance.db_instance.certificate
}

output "web_container_status" {
  value = scaleway_container.web_container.status
}

output "web_container_id" {
  value = scaleway_container.web_container.id
}

output "web_container_image" {
  value = var.WEB_CONTAINER_IMAGE
}
