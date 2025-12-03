import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PersonCrudComponent } from './person-crud.component';

describe('PersonCrud', () => {
  let component: PersonCrudComponent;
  let fixture: ComponentFixture<PersonCrudComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PersonCrudComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PersonCrudComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
