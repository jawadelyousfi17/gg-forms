set -e
npx prisma db push --accept-data-loss
if [ "$RUN_SEED" = "true" ]; then npx prisma db seed; fi
exec npm run start