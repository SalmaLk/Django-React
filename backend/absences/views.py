from django.utils import timezone
from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Absence
from .serializers import AbsenceSerializer, AbsenceCreateSerializer
from stagepro_backend.permissions import IsStudent, IsEnterprise, IsChefDepartement, IsAdmin
from stagepro_backend.exceptions import PermissionDeniedError, BadRequestError, AuthorizationError
from rest_framework.permissions import IsAuthenticated


class AbsenceViewSet(viewsets.ModelViewSet):
    queryset = Absence.objects.all().order_by('-date_absence')
    serializer_class = AbsenceSerializer

    def get_permissions(self):
        if self.action in ['create', 'destroy']:
            return [IsEnterprise()]
        if self.action in ['justifier']:
            return [IsStudent()]
        if self.action in ['valider']:
            return [IsChefDepartement()]
        return [IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        if not user.is_authenticated:
            return Absence.objects.none()
            
        qs = Absence.objects.all().select_related(
            'candidature__etudiant', 
            'candidature__offre__entreprise'
        ).order_by('-date_absence')

        if user.role == 'Étudiant':
            return qs.filter(candidature__etudiant__user=user)
        
        if user.role == 'Entreprise':
            return qs.filter(candidature__offre__entreprise__user=user)
        
        if user.role == 'Chef_Departement':
            chef_profile = getattr(user, 'profil_chef', None)
            if chef_profile and chef_profile.departement_id:
                return qs.filter(candidature__etudiant__departement_id=chef_profile.departement_id)
            return qs.all() # Fallback for debugging: if chef has no dept, show all


            
        if user.role == 'Admin':
            return qs
            
        return qs.none()


    def create(self, request, *args, **kwargs):
        # Only company can signal absence for an ACTIVE internship
        serializer = AbsenceCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        candidature = serializer.validated_data['candidature']
        if candidature.statut != 'Stage_actif' and candidature.statut != 'Terminé':
            raise PermissionDeniedError("Vous ne pouvez signaler une absence que pour un stage actif (En cours).")
            
        # Manually create to ensure correct serializer return
        absence = serializer.save()
        return Response(AbsenceSerializer(absence).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'])
    def justifier(self, request, pk=None):
        absence = self.get_object()
        if absence.candidature.etudiant.user != request.user:
            raise PermissionDeniedError("Vous ne pouvez justifier que vos propres absences.")
        
        justification = request.data.get('justification')
        if not justification:
            raise BadRequestError("Une justification est obligatoire.")
            
        absence.justification = justification
        if 'document_justificatif' in request.FILES:
            absence.document_justificatif = request.FILES['document_justificatif']
        
        absence.statut = 'Justifiée'
        absence.save()
        return Response(AbsenceSerializer(absence).data)

    @action(detail=True, methods=['post'])
    def valider(self, request, pk=None):
        absence = self.get_object()
        # Logan logic: Chef validation closes the loop
        statut = request.data.get('statut') # 'Justifiée' or 'Non_justifiée'
        if statut not in ['Justifiée', 'Non_justifiée']:
             raise BadRequestError("Statut de validation invalide.")
             
        absence.statut = statut
        absence.valide_le = timezone.now()
        absence.save()
        return Response(AbsenceSerializer(absence).data)

