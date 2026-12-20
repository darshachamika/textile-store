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

## Photo estimates (experimental)

Open My measurements after signing in. Enter barefoot height, then supply full-length front and side photos of the same person. MediaPipe Pose Landmarker Lite runs in the browser. No photo is uploaded by this feature. Select Use estimates, check each field, then Save measurements. The separate virtual fitting room has its own consent and provider settings.

The algorithm measures horizontal silhouette spans at approximate bust, waist and hip levels relative to shoulder and hip landmarks. It scales each view by the visible height, approximates circumferences with ellipses and uses front shoulder landmark spacing for shoulder width. Widths include clothing. Pose, lens distortion, hairstyle, perspective, loose fabric and segmentation errors affect results. No accuracy against tape measurements has been established. Use manual measurements for buying decisions.

The [MediaPipe pose model](https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task) is served locally. The predev and prebuild hooks copy the installed vision runtime into public/mp-runtime. Run npm ci after pulling these changes.

## Fit map and personal feedback

The diagram compares the selected size or best match at the bust, waist and hips. Labels and signed gaps accompany each colour. If no size meets the criteria, the closest row is shown for comparison only.

On /orders, rate an adult dress after its demo order reaches Delivered. The server checks the session owner, order reference, status, SKU and size. A new rating replaces the previous one for that line. Removing it allows any earlier rating for the same style to apply. Guest ratings are tied to the original guest session.

The most recent rating for the same SKU reranks qualifying sizes. Too tight limits suggestions to larger sizes. Too loose limits them to smaller ones. Fits well prioritises that size only if it still qualifies. This is a personal rule, not model training. Shoppers can switch to measurements alone at any time. Ratings never change other shoppers’ results or override stock checks.
