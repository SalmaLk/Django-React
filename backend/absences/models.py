from django.db import models

class Absence(models.Model):
    STATUT_CHOICES = (
        ('Signaler', 'Signalée'),
        ('Justifiée', 'Justifiée'),
        ('Non_justifiée', 'Non justifiée'),
    )

    id_absence = models.AutoField(primary_key=True)
    candidature = models.ForeignKey('candidatures.Candidature', on_delete=models.CASCADE, related_name='absences')
    date_absence = models.DateField()
    motif_signalement = models.TextField() # Par l'entreprise
    justification = models.TextField(null=True, blank=True) # Par l'étudiant
    document_justificatif = models.FileField(upload_to='justifications/', null=True, blank=True)
    statut = models.CharField(max_length=20, choices=STATUT_CHOICES, default='Signaler')
    cree_le = models.DateTimeField(auto_now_add=True)
    valide_le = models.DateTimeField(null=True, blank=True) # Par le chef pour cloturer

    def __str__(self):
        return f"Absence {self.candidature.etudiant} le {self.date_absence}"
