-- Remet dans l'ordre du catalogue (du plus récent au plus ancien) les modèles du premier catalogue.
UPDATE "DeviceModel" d SET "sortOrder" = u."sortOrder"
FROM (VALUES ('apple','iphone-15',13), ('apple','iphone-14',17), ('apple','iphone-13',20), ('samsung','galaxy-s24',8), ('samsung','galaxy-s23',12), ('samsung','galaxy-s22',16), ('sony','playstation-5',2), ('nintendo','switch',3), ('dyson','v11',3)) AS u("brandSlug", "modelSlug", "sortOrder")
JOIN "Brand" b ON b."slug" = u."brandSlug"
WHERE d."brandId" = b."id" AND d."slug" = u."modelSlug";
