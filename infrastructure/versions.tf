terraform {
  required_version = "~> 1.13.0"

  required_providers {
    random = {
      source  = "hashicorp/random"
      version = "3.9.1"
    }
    scaleway = {
      source  = "scaleway/scaleway"
      version = "2.94.1"
    }
    sentry = {
      source  = "jianyuan/sentry"
      version = "0.19.0"
    }
  }

  backend "s3" {
    bucket                      = "coop-mediation-numerique-terraform-state"
    region                      = "fr-par"
    endpoints                   = { s3 = "https://s3.fr-par.scw.cloud" }
    skip_credentials_validation = true
    skip_region_validation      = true
    skip_requesting_account_id  = true
    skip_metadata_api_check     = true
    skip_s3_checksum            = true
  }
}

provider "scaleway" {
  project_id = var.SCW_PROJECT_ID
}

provider "sentry" {
  base_url = "${var.SENTRY_URL}/api/"
  token    = var.SENTRY_ALERTES_TOKEN
}
