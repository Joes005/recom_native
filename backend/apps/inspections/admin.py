from django.contrib import admin
from .models import (
    InspectionAssignment,
    InspectionChecklist,
    InspectionMedia,
    InspectionRequest,
    InspectionResult,
    Inspector,
)

admin.site.register(Inspector)
admin.site.register(InspectionRequest)
admin.site.register(InspectionAssignment)
admin.site.register(InspectionChecklist)
admin.site.register(InspectionResult)
admin.site.register(InspectionMedia)
