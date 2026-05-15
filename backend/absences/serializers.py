from rest_framework import serializers
from .models import Absence
from candidatures.serializers import CandidatureSerializer

class AbsenceSerializer(serializers.ModelSerializer):
    etudiant_nom = serializers.CharField(source='candidature.etudiant.nom', read_only=True)
    etudiant_prenom = serializers.CharField(source='candidature.etudiant.prenom', read_only=True)
    etudiant_courriel = serializers.CharField(source='candidature.etudiant.user.courriel', read_only=True)
    etudiant_departement = serializers.CharField(source='candidature.etudiant.departement.nom', read_only=True)
    offre_titre = serializers.CharField(source='candidature.offre.titre', read_only=True)

    entreprise_nom = serializers.CharField(source='candidature.offre.entreprise.nom', read_only=True)
    
    class Meta:
        model = Absence
        fields = '__all__'

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data['id'] = instance.id_absence
        return data


class AbsenceCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Absence
        fields = ('candidature', 'date_absence', 'motif_signalement')
