locals {
  alertes_sentry = jsondecode(file("${path.module}/alertes-sentry.json"))

  alertes = local.is_main ? local.alertes_sentry.alertes : {}
}

data "sentry_team" "alertes" {
  count = local.is_main ? 1 : 0

  organization = var.SENTRY_ORG
  slug         = local.alertes_sentry.equipe
}

resource "sentry_issue_alert" "alertes" {
  for_each = local.alertes

  organization = var.SENTRY_ORG
  project      = var.NEXT_PUBLIC_APP_SLUG
  name         = each.value.nom
  environment  = local.alertes_sentry.environnement
  action_match = "any"
  filter_match = "all"
  frequency    = each.value.frequence_minutes
  conditions_v2 = [
    for declencheur in each.value.declencheurs : {
      first_seen_event = declencheur.type == "nouvelle" ? {} : null
      regression_event = declencheur.type == "regression" ? {} : null
      event_frequency = declencheur.type == "frequence" ? {
        comparison_type = "count"
        value           = lookup(declencheur, "occurrences", null)
        interval        = lookup(declencheur, "periode", null)
      } : null
    }
  ]

  actions_v2 = [
    {
      notify_email = {
        target_type       = "Team"
        target_identifier = data.sentry_team.alertes[0].internal_id
        fallthrough_type  = "ActiveMembers"
      }
    },
  ]

  lifecycle {
    precondition {
      condition     = var.SENTRY_ALERTES_TOKEN != ""
      error_message = "SENTRY_ALERTES_TOKEN manque dans le Secret Manager : les alertes Sentry de la production ne peuvent pas être gérées."
    }
  }
}
