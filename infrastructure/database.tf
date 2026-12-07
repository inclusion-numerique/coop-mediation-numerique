data "scaleway_rdb_instance" "db_instance" {
  name = var.DATABASE_INSTANCE_NAME
}

resource "random_password" "database" {
  count = local.is_main ? 0 : 1

  length           = 52
  override_special = "-_"
  min_lower        = 1
  min_upper        = 1
  min_numeric      = 1
  min_special      = 1
}

resource "scaleway_rdb_user" "database_user" {
  count = local.is_main ? 0 : 1

  instance_id = data.scaleway_rdb_instance.db_instance.instance_id
  name        = local.database_user
  password    = random_password.database[0].result
}

resource "scaleway_rdb_database" "database" {
  count = local.is_main ? 0 : 1

  instance_id = data.scaleway_rdb_instance.db_instance.instance_id
  name        = local.database_name
}

resource "scaleway_rdb_privilege" "database_privilege" {
  count = local.is_main ? 0 : 1

  instance_id   = data.scaleway_rdb_instance.db_instance.instance_id
  database_name = local.database_name
  user_name     = local.database_user
  permission    = "all"

  depends_on = [
    scaleway_rdb_database.database,
    scaleway_rdb_user.database_user,
  ]
}

moved {
  from = scaleway_rdb_user.databaseUser
  to   = scaleway_rdb_user.databaseUser[0]
}

moved {
  from = scaleway_rdb_database.database
  to   = scaleway_rdb_database.database[0]
}

moved {
  from = scaleway_rdb_privilege.databasePrivilege
  to   = scaleway_rdb_privilege.databasePrivilege[0]
}

moved {
  from = scaleway_rdb_user.databaseUser[0]
  to   = scaleway_rdb_user.database_user[0]
}

moved {
  from = scaleway_rdb_privilege.databasePrivilege[0]
  to   = scaleway_rdb_privilege.database_privilege[0]
}
