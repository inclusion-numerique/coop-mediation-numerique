locals {
  is_main = var.namespace == "main"

  main_domain    = var.MAIN_SUBDOMAIN == "" ? var.MAIN_ROOT_DOMAIN : "${var.MAIN_SUBDOMAIN}.${var.MAIN_ROOT_DOMAIN}"
  preview_domain = var.PREVIEW_SUBDOMAIN == "" ? var.PREVIEW_ROOT_DOMAIN : "${var.PREVIEW_SUBDOMAIN}.${var.PREVIEW_ROOT_DOMAIN}"

  preview_subdomain = trimsuffix(
    trimsuffix(substr(var.namespace, 0, 63 - 1 - length(local.preview_domain)), "-"),
    "_",
  )

  subdomain = local.is_main ? "" : local.preview_subdomain
  hostname  = local.is_main ? local.main_domain : "${local.preview_subdomain}.${local.preview_domain}"

  database_name = "${var.NEXT_PUBLIC_APP_SLUG}-${var.namespace}"
  database_user = "${var.NEXT_PUBLIC_APP_SLUG}-${var.namespace}"

  container_name = substr(var.namespace, 0, 34)

  email_from_address = local.is_main ? "bot@${local.main_domain}" : "bot+${var.namespace}@${local.main_domain}"
  email_from_name    = local.is_main ? var.NEXT_PUBLIC_APP_NAME : "[${var.namespace}] ${var.NEXT_PUBLIC_APP_NAME}"

  database_certificate_file = "/tmp/database-ca.pem"

  database_url = local.is_main ? var.ENTREPOT_DATABASE_URL : format(
    "postgres://%s:%s@%s:%s/%s?sslmode=verify-ca&sslrootcert=%s&uselibpqcompat=true&options=-c%%20search_path%%3Dcoop,public",
    local.database_user,
    random_password.database[0].result,
    data.scaleway_rdb_instance.db_instance.endpoint_ip,
    data.scaleway_rdb_instance.db_instance.endpoint_port,
    local.database_name,
    local.database_certificate_file,
  )

  migrations_database_url = local.is_main ? "" : format(
    "postgres://%s:%s@%s:%s/%s?sslmode=require&sslcert=%s&sslaccept=strict&options=-c%%20search_path%%3Dcoop,public",
    local.database_user,
    random_password.database[0].result,
    basename(data.scaleway_rdb_instance.db_instance.id),
    data.scaleway_rdb_instance.db_instance.endpoint_port,
    local.database_name,
    local.database_certificate_file,
  )

  jobs = local.is_main ? {
    "anonymiser-les-comptes-inactifs"    = "0 1 * * *"
    "inactive-users-reminders"           = "0 0 * * *"
    "recaler-la-situation-des-activites" = "0 4 * * *"
    "remove-orphan-brevo-contacts"       = "0 3 * * *"
    "retirer-les-roles-vacants"          = "0 0 * * *"
    "supprimer-les-usagers-sans-suivi"   = "0 5 * * *"
    "sync-rdvsp-data"                    = "0 2 * * *"
    "synchroniser-les-roles-brevo"       = "0 2 * * *"
    } : var.namespace == "dev" ? {
    "sync-rdvsp-data" = "0 2 * * *"
  } : {}
}
