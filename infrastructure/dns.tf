locals {
  container_domain_name = trimsuffix(trimprefix(scaleway_container.web_container.public_endpoint, "https://"), "/")
}

data "scaleway_domain_zone" "dns_zone" {
  domain    = local.is_main ? var.MAIN_ROOT_DOMAIN : var.PREVIEW_ROOT_DOMAIN
  subdomain = local.is_main ? var.MAIN_SUBDOMAIN : var.PREVIEW_SUBDOMAIN
}

resource "scaleway_domain_record" "web_dns_record" {
  dns_zone = data.scaleway_domain_zone.dns_zone.id
  type     = local.subdomain == "" ? "ALIAS" : "CNAME"
  name     = local.subdomain
  data     = "${local.container_domain_name}."
  ttl      = 300
}

resource "scaleway_container_domain" "web_container_domain" {
  container_id = scaleway_container.web_container.id
  hostname     = local.hostname

  depends_on = [
    scaleway_domain_record.web_dns_record,
    scaleway_container.web_container,
  ]
}

moved {
  from = scaleway_domain_record.webDnsRecord
  to   = scaleway_domain_record.web_dns_record
}

moved {
  from = scaleway_container_domain.webContainerDomain
  to   = scaleway_container_domain.web_container_domain
}
