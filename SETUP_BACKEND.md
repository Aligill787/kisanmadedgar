# Local plant disease backend (deprecated)

The local Python/Torch plant disease backend has been removed from this project.

Plant disease detection has been removed from this project, so the old local inference path is no longer required.

- `plant_disease_inference.py` is removed.
- `external/plant_disease_detection-main/data_file/efficientnet_b0_plant_modelarc.pth` is no longer required for the Expo app.
- The legacy backend stub still exposes a health endpoint, but `/api/analyze` returns a disabled response.

If you want a local model backend again later, restore the legacy code from version control and reinstall Python + PyTorch.
