from rest_framework import serializers
from .models import RapportDeStage

class RapportDeStageSerializer(serializers.ModelSerializer):
    etudiant_nom = serializers.CharField(source='etudiant.user.courriel', read_only=True)
    offre_titre = serializers.CharField(source='offre.titre', read_only=True)
    
    class Meta:
        model = RapportDeStage
        fields = '__all__'
        read_only_fields = ('id_rapport', 'soumis_le', 'note', 'commentaire', 'etudiant')

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data['id'] = instance.id_rapport
        return data

