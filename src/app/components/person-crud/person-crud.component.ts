import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common'; // Importa CommonModule para *ngIf, *ngFor, [ngClass]
import { PersonService } from '../../services/person';
import { Person } from '../../models/person';
import { ChangeDetectorRef } from '@angular/core';

@Component({
  selector: 'app-person-crud',
  templateUrl: './person-crud.html',
  standalone: true,
  styleUrls: ['./person-crud.scss'],
    imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
  ]
})
export class PersonCrudComponent implements OnInit {


  personForm!: FormGroup;
  persons: Person[] = [];
  searchId: number | null = null;
  selectedPersonId: number | null = null;

  message: string | null = null;
  messageType: 'success' | 'danger' | null = null;

  isEditDeleteEnabled = false;

  constructor(
    private fb: FormBuilder,
    private personService: PersonService,
    private cd: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.buildForm();
    this.loadPersons();
  }

  buildForm(): void {
    this.personForm = this.fb.group({
      name: ['', Validators.required],
      birth_date: ['', Validators.required],
      cpf: ['', [Validators.required]],
      gender: ['M', Validators.required],
      height: [0, [Validators.required, Validators.min(0.1)]],
      weight: [0, [Validators.required, Validators.min(0.1)]],
    });
  }

  loadPersons(): void {
  this.personService.getAll().subscribe({
    next: (data) => {
      this.persons = [...data];
      this.cd.detectChanges();
    },
    error: () => this.showMessage('Erro ao carregar pessoas.', 'danger')
  });
}

  onInclude(): void {
    if (this.personForm.invalid) {
      this.showMessage('Preencha todos os campos obrigatórios.', 'danger');
      return;
    }

    const payload: Person = this.personForm.value;

    this.personService.create(payload).subscribe({
      next: (person) => {
        this.showMessage(`Pessoa ${person.name} incluída com sucesso.`, 'success');
        this.personForm.reset({ gender: 'M', height: 0, weight: 0 });
        this.selectedPersonId = null;
        this.isEditDeleteEnabled = false;
        this.loadPersons();
      },
      error: () => this.showMessage('Erro ao incluir pessoa.', 'danger')
    });
  }

  onSearch(): void {
  if (!this.searchId) {
    this.showMessage('Informe um ID para pesquisar.', 'danger');
    return;
  }

  this.personService.getById(this.searchId).subscribe({
    next: (person) => {
      this.selectedPersonId = person.id ?? null;
      this.personForm.patchValue(person);
      this.isEditDeleteEnabled = true;

      this.cd.detectChanges();
      this.showMessage(`Pessoa ${person.name} carregada para edição.`, 'success');
    },
    error: () => {
      this.showMessage('Pessoa não encontrada.', 'danger');
      this.isEditDeleteEnabled = false;
      this.selectedPersonId = null;
    }
  });
}

  onUpdate(): void {
    if (!this.selectedPersonId) {
      this.showMessage('Pesquise uma pessoa antes de alterar.', 'danger');
      return;
    }

    if (this.personForm.invalid) {
      this.showMessage('Formulário inválido.', 'danger');
      return;
    }

    const payload: Person = this.personForm.value;

    this.personService.update(this.selectedPersonId, payload).subscribe({
      next: (person) => {
        this.showMessage(`Pessoa ${person.name} alterada com sucesso.`, 'success');
        this.loadPersons();
      },
      error: () => this.showMessage('Erro ao alterar pessoa.', 'danger')
    });
  }

  onDelete(): void {
    if (!this.selectedPersonId) {
      this.showMessage('Pesquise uma pessoa antes de excluir.', 'danger');
      return;
    }


    console.log('Confirmação de exclusão solicitada. Prosseguindo com a exclusão por padrão.');

    this.personService.delete(this.selectedPersonId).subscribe({
      next: () => {
        this.showMessage('Pessoa excluída com sucesso.', 'success');
        this.personForm.reset({ gender: 'M', height: 0, weight: 0 });
        this.selectedPersonId = null;
        this.isEditDeleteEnabled = false;
        this.loadPersons();
      },
      error: () => this.showMessage('Erro ao excluir pessoa.', 'danger')
    });
  }

  onIdealWeight(): void {
    if (!this.selectedPersonId) {
      this.showMessage('Pesquise uma pessoa antes de calcular o peso ideal.', 'danger');
      return;
    }

    this.personService.calculateIdealWeight(this.selectedPersonId).subscribe({
      next: (res) => {
        // AVISO: alert() nativo substituído por mensagem na UI.
        const idealWeightMsg = `Peso ideal: ${res.ideal_weight.toFixed(2)} kg`;
        console.log(idealWeightMsg);
        this.showMessage(idealWeightMsg, 'success');
      },
      error: () => this.showMessage('Erro ao calcular peso ideal.', 'danger')
    });
  }

  private showMessage(msg: string, type: 'success' | 'danger'): void {
    this.message = msg;
    this.messageType = type;
    setTimeout(() => {
      this.message = null;
      this.messageType = null;
    }, 4000);
  }
}
