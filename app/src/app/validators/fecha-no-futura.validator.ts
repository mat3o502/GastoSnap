import { AbstractControl, ValidationErrors } from '@angular/forms';

export function hoyLocal(): string {
  return new Date().toLocaleDateString('en-CA');
}

export function fechaNoFutura(control: AbstractControl): ValidationErrors | null {
  const valor = control.value;
  if (!valor) {
    return null;
  }
  const fecha = String(valor).slice(0, 10);
  return fecha > hoyLocal() ? { fechaFutura: true } : null;
}
