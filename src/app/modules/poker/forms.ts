import {Injectable} from '@angular/core';
import {
  AbstractControl,
  FormArray,
  FormControl,
  FormGroup,
  ValidationErrors,
  Validators
} from '@angular/forms';
import {IPoker}                             from './interfaces/i-poker';

@Injectable()
export class Forms {
  private CruFields: any = {
    id: new FormControl(null, []),
    name: new FormControl('', [Validators.required, Validators.minLength(5)]),
    storyPointConfigId: new FormControl(null, [Validators.required]),
    ticketNames: new FormArray([]),
  };

  newTicketName(): FormGroup {
    return new FormGroup({
      name: new FormControl('', [Validators.required, Validators.minLength(5)])
    })
  }

  getFields(): any {
    return this.CruFields;
  }

  createCruForm(): FormGroup {
    return new FormGroup(
      {
        id: this.CruFields.id,
        name: this.CruFields.name,
        storyPointConfigId: this.CruFields.storyPointConfigId,
        ticketNames: this.CruFields.ticketNames,
      }
    );
  }

  getFieldValue(field: string): string {
    return this.getField(field).value;
  }

  getField(field: string): FormControl {
    return this.CruFields[field];
  }

  getArrayField(field: string): FormArray {
    return this.CruFields[field];
  }

  private ConfigFields: any = {
    name: new FormControl('', [Validators.required, Validators.minLength(3)]),
    sizesConfig: new FormArray([]),
    dimensionsConfig: new FormArray([]),
    pointsMapping: new FormArray([]),
  };

  newSizeConfig(): FormGroup {
    return new FormGroup({
      name: new FormControl('', [Validators.required]),
    });
  }

  newDimensionConfig(sizeConfig: any[]): FormGroup {
    const sizeValues = new FormArray([]);
    for (const size of sizeConfig) {
      sizeValues.push(new FormGroup({
        name: new FormControl(size.name),
        value: new FormControl(1, [Validators.required, Validators.min(1)]),
      }));
    }
    return new FormGroup({
      name: new FormControl('', [Validators.required]),
      sizeValues: sizeValues,
    });
  }

  newPointsMapping(): FormGroup {
    return new FormGroup({
      totalRangeMin: new FormControl(0, [Validators.required, Validators.min(0)]),
      totalRangeMax: new FormControl(0, [Validators.required, Validators.min(0)]),
      points: new FormControl(1, [Validators.required, Validators.min(1)]),
    });
  }

  createConfigForm(): FormGroup {
    return new FormGroup({
      name: this.ConfigFields.name,
      sizesConfig: this.ConfigFields.sizesConfig,
      dimensionsConfig: this.ConfigFields.dimensionsConfig,
      pointsMapping: this.ConfigFields.pointsMapping,
    }, {validators: allConfigsRequiredValidator});
  }

  getSizesConfigField(): FormArray {
    return this.ConfigFields.sizesConfig;
  }

  getDimensionsConfigField(): FormArray {
    return this.ConfigFields.dimensionsConfig;
  }

  getPointsMappingField(): FormArray {
    return this.ConfigFields.pointsMapping;
  }

  getSizeValuesField(dimensionIndex: number, form: FormGroup): FormArray {
    return (form.get('dimensionsConfig') as FormArray).at(dimensionIndex).get('sizeValues') as FormArray;
  }
}

function allConfigsRequiredValidator(control: AbstractControl): ValidationErrors | null {
  const sizesConfig = control.get('sizesConfig') as FormArray;
  const dimensionsConfig = control.get('dimensionsConfig') as FormArray;
  const pointsMapping = control.get('pointsMapping') as FormArray;

  const allFilled =
    (sizesConfig?.length ?? 0) > 0 &&
    (dimensionsConfig?.length ?? 0) > 0 &&
    (pointsMapping?.length ?? 0) > 0;

  return allFilled ? null : {allConfigsRequired: true};
}
