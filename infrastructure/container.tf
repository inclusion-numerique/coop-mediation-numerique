locals {
  environnement_web = merge(local.is_main ? {
    ENTREPOT_BASTION_HOST = var.ENTREPOT_BASTION_HOST
    ENTREPOT_BASTION_USER = var.ENTREPOT_BASTION_USER
    ENTREPOT_BASTION_PORT = var.ENTREPOT_BASTION_PORT
    ENTREPOT_DB_HOST      = "172.16.20.14"
    ENTREPOT_DB_PORT      = "5432"
    ENTREPOT_TUNNEL_PORT  = "5433"
    } : {
    DATABASE_CA = base64encode(data.scaleway_rdb_instance.db_instance.certificate)
    }, {
    BREVO_USERS_LIST_ID     = var.BREVO_USERS_LIST_ID
    EMAIL_FROM_ADDRESS      = local.email_from_address
    EMAIL_FROM_NAME         = local.email_from_name
    BASE_URL                = local.hostname
    NEXTAUTH_URL            = local.hostname
    SMTP_PORT               = local.is_main ? var.SMTP_PORT : "1025"
    NEXT_TELEMETRY_DISABLED = "1"
    TZ                      = "UTC"
  })

  secrets_web = merge(local.is_main ? {
    BREVO_API_KEY                = var.BREVO_API_KEY
    ENTREPOT_BASTION_SSH_KEY     = var.ENTREPOT_BASTION_SSH_KEY
    ENTREPOT_BASTION_KNOWN_HOSTS = var.ENTREPOT_BASTION_KNOWN_HOSTS
    ENTREPOT_DATABASE_CA         = var.ENTREPOT_DATABASE_CA
    ENTREPOT_DATABASE_URL        = var.ENTREPOT_DATABASE_URL
    } : {}, {
    DATABASE_URL                           = local.database_url
    PROCONNECT_CLIENT_SECRET               = local.is_main ? var.PROCONNECT_MAIN_CLIENT_SECRET : var.PROCONNECT_PREVIEW_CLIENT_SECRET
    RDV_SERVICE_PUBLIC_OAUTH_CLIENT_ID     = local.is_main ? var.RDV_SERVICE_PUBLIC_MAIN_OAUTH_CLIENT_ID : var.RDV_SERVICE_PUBLIC_PREVIEW_OAUTH_CLIENT_ID
    RDV_SERVICE_PUBLIC_OAUTH_CLIENT_SECRET = local.is_main ? var.RDV_SERVICE_PUBLIC_MAIN_OAUTH_CLIENT_SECRET : var.RDV_SERVICE_PUBLIC_PREVIEW_OAUTH_CLIENT_SECRET
    RDV_SERVICE_PUBLIC_WEBHOOK_SECRET      = var.RDV_SERVICE_PUBLIC_WEBHOOK_SECRET
    RDV_SERVICE_PUBLIC_WEBHOOK_DEBUG       = local.is_main ? "0" : "1"
    HMAC_SECRET_KEY                        = var.HMAC_SECRET_KEY
    NEXTAUTH_SECRET                        = var.NEXTAUTH_SECRET
    SMTP_USERNAME                          = local.is_main ? var.SMTP_USERNAME : var.SMTP_MAILDEV_USERNAME
    SMTP_PASSWORD                          = local.is_main ? var.SMTP_PASSWORD : var.SMTP_MAILDEV_PASSWORD
    SMTP_SERVER                            = local.is_main ? var.SMTP_SERVER : "maildev.coop-numerique.anct.gouv.fr"
  })
}

data "scaleway_container_namespace" "container_namespace" {
  name = var.CONTAINER_NAMESPACE_NAME
}

resource "scaleway_container" "web_container" {
  name               = local.container_name
  namespace_id       = data.scaleway_container_namespace.container_namespace.namespace_id
  image              = var.WEB_CONTAINER_IMAGE
  min_scale          = local.is_main ? 2 : 0
  max_scale          = local.is_main ? 3 : 1
  cpu_limit          = local.is_main ? 1120 : 560
  memory_limit_bytes = local.is_main ? 2048000000 : 1024000000

  environment_variables        = local.environnement_web
  secret_environment_variables = local.secrets_web

  lifecycle {
    precondition {
      condition = local.is_main || !anytrue([
        for nom in concat(keys(local.environnement_web), keys(local.secrets_web)) : startswith(nom, "ENTREPOT_")
      ])
      error_message = "Seule la production reçoit les accès à l'Entrepôt (variables ENTREPOT_*)."
    }
  }
}

moved {
  from = scaleway_container.webContainer
  to   = scaleway_container.web_container
}
