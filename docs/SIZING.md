# Dress sizing

Visit /account/measurements to save a profile after sign-in. The store API takes the owner from the session. Only the signed-in shopper can read, replace or remove their profile. Measurements are stored in customers.measurements. They are not sent to try-on providers. A one-time check on a product page uses component state only.

## Catalog setup

Use /admin/inventory with a configured staff ID. Expand an adult dress, open Dress size chart and enter the full bust, waist and hip circumferences for every size. Measure the finished garment without stretching it. Pick the stretch level of the least flexible fitted area. Confirm physical measurements before publishing. A published chart is stored in products.sizeChart. Explicit null disables the chart. A missing field on an original demo dress displays clearly labelled synthetic data. No reseeding or migration is required.

## Estimate rules

The calculation uses garment circumference minus body circumference in centimetres. Height and shoulder width are optional profile data for future product measurements. They do not influence this estimate.

| Preference | Bust | Waist | Hips |
| --- | ---: | ---: | ---: |
| Close | 3 | 3 | 4 |
| Regular | 6 | 6 | 8 |
| Relaxed | 10 | 10 | 12 |

Subtract 0, 1 or 2 cm from each target for no, light or moderate stretch respectively. Reject a row when any gap is more than 4 cm below target or 7 cm above it. Also require minimum gaps of 2, 1 or 0 cm respectively. Rank eligible sizes by the sum of squared deviations from the adjusted targets. Break ties in chart order. Show the closest size even if sold out, but only offer an in-stock qualifying size for selection. Inventory without a recorded quantity follows the demo store's available-by-default behavior.

These are starting assumptions for adult dresses, not validated tailoring standards. Check the thresholds against measured garments and wearer feedback before commercial use. Flared skirts and fitted bodices may require different rules. Do not infer fit from generated photos.
