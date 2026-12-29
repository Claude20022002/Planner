#!/bin/sh
# Rôle : créer le seau de la démonstration et une clé qui n'ouvre que ce seau.
set -eu
until mc alias set demo http://demo-fichiers:9000 "$MINIO_ROOT_USER" "$MINIO_ROOT_PASSWORD" >/dev/null 2>&1; do sleep 2; done
mc mb --ignore-existing demo/planner >/dev/null
# Calculé avec retard par MinIO : complète garde-disque.sh, ne le remplace pas
mc quota set demo/planner --size 5gi >/dev/null
cat > /tmp/seau.json <<'REGLE'
{"Version":"2012-10-17","Statement":[
  {"Effect":"Allow","Action":["s3:GetObject","s3:PutObject","s3:DeleteObject"],"Resource":["arn:aws:s3:::planner/*"]},
  {"Effect":"Allow","Action":["s3:ListBucket"],"Resource":["arn:aws:s3:::planner"]}
]}
REGLE
mc admin policy create demo planner-seau /tmp/seau.json >/dev/null
mc admin user add demo "$S3_CLE_ACCES" "$S3_CLE_SECRETE" >/dev/null
mc admin policy attach demo planner-seau --user "$S3_CLE_ACCES" >/dev/null 2>&1 || true
# L'image n'a pas grep
case "$(mc admin user info demo "$S3_CLE_ACCES")" in
    *planner-seau*) ;;
    *) echo "La clé n'a pas reçu ses droits sur le seau." >&2; exit 1 ;;
esac
echo "seau prêt"
