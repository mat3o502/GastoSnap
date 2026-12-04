import { Directive, Input, OnChanges, SimpleChanges, forwardRef } from '@angular/core';
import { AbstractControl, NG_VALIDATORS, ValidationErrors, Validator } from '@angular/forms';

@Directive({
  selector: '[appCoincideCon]',
  standalone: true,
  providers: [
    { provide: NG_VALIDATORS, useExisting: forwardRef(() => CoincideConDirective), multi: true },
  ],
})
export class CoincideConDirective implements Validator, OnChanges {
  @Input('appCoincideCon') otroValor = '';

  private alCambiar: () => void = () => {};

  validate(control: AbstractControl): ValidationErrors | null {
    return control.value === this.otroValor ? null : { noCoincide: true };
  }

  registerOnValidatorChange(fn: () => void): void {
    this.alCambiar = fn;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['otroValor']) {
      this.alCambiar();
    }
  }
}
