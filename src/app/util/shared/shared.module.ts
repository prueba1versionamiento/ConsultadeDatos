import { NgModule } from '@angular/core';

import { BasicModule } from './basic.module';

import { AccionesDialogoComponent } from './componentes/accionesDialogo.component';
import { AccionesConsultaComponent } from './componentes/accionesConsulta.component';
import { AccionesCabeceraComponent } from './componentes/accionesCabecera.component';
import { AccionesEditarComponent } from './componentes/accionesEditar.componente';
import { AccionesRegistroComponent } from './componentes/accionesRegistro.component';
import { AccionesRegistroMenuComponent } from './componentes/accionesRegistroMenu.component';
import { ReversarCajaComponent } from './componentes/reversarCaja.component';
import { AlertDialogComponent } from './componentes/alertDialog.component';
import { ValidacionListasNegrasComponent } from './componentes/validacionListasNegras.component';


@NgModule({
    imports: [AccionesDialogoComponent, AccionesConsultaComponent, AccionesCabeceraComponent, AccionesEditarComponent, AccionesRegistroComponent, AccionesRegistroMenuComponent,
        ReversarCajaComponent, AlertDialogComponent, ValidacionListasNegrasComponent],
    exports: [BasicModule, AccionesDialogoComponent, AccionesConsultaComponent, AccionesCabeceraComponent, AccionesEditarComponent, AccionesRegistroComponent, AccionesRegistroMenuComponent,
        ReversarCajaComponent, AlertDialogComponent, ValidacionListasNegrasComponent]
})
export class SharedModule { }
