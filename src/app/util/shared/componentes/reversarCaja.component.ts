import { Component, Input } from '@angular/core';
import { ConfirmationService } from 'primeng/api';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { CimaUtil } from '@cima/libreria/util/componentes/cima-util.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  // tslint:disable-next-line:component-selector
  selector: 'reversar-caja',
  templateUrl: 'reversarCaja.html',
  standalone: true,
  imports: [SharedModule]
})

export class ReversarCajaComponent {

  @Input()
  componente: BaseComponent;

  @Input()
  reg: any;

  @Input()
  etiqueta: String = 'Reversar';

  @Input()
  solicitarClave = true;

  @Input()
  formulario: boolean = false;

  mostrarDialogoGenerico: boolean = false;

  usuario: string;

  password: string;

  descripcion: string;

  message: string = "";

  constructor(private confirmationService: ConfirmationService) {
  }


  reversarTransaccion(reg: any) {

    if (this.componente.mod === 6 && this.componente.tran === 99 && !this.componente.estaVacio(reg.cusuario) && reg.cusuario === 'BATCH') {
      this.componente.mostrarMensajeError('EL MOVIMIENTO FUE GENERADO POR UN PROCESO BATCH Y NO ADMITE REVERSO.');
      return;
    }

    this.componente.selectRegistro(reg);

    if (this.formulario) {
      this.mostrarDialogoGenerico = true;
      this.message = `¿Está seguro que desea ${this.etiqueta.toLowerCase()} la transacción?`;
      this.descripcion = null;
      this.password = null;
      this.usuario = this.componente.appService.dtoServicios.mradicacion.cusuario;
    } else {
      this.alertDialog();
    }
  }

  alertDialog() {
    if (this.solicitarClave) {
      this.confirmationService.confirm({
        message: `Está seguro que desea ${this.etiqueta.toLowerCase()} la transacción. ?`,
        header: 'Clave de Autorización',
        acceptLabel: 'Sí',
        rejectLabel: 'No',
        acceptIcon: 'pi pi-check',
        rejectIcon: 'pi pi-times',
        accept: () => {
          const ju = document.getElementById('ju') ? document.getElementById('ju')['value'] : null;
          const jp = document.getElementById('jp') ? document.getElementById('jp')['value'] : null;
          if (this.componente.estaVacio(ju) || this.componente.estaVacio(jp)) {
            this.componente.mostrarMensajeError('DEBE INGRESAR EL USUARIO Y CLAVE DE AUTORIZACIÓN');
            return;
          }
          this.componente.rqMantenimiento.cusuarioreverso = ju.toUpperCase();
          this.componente.rqMantenimiento.pwdreverso = CimaUtil.hashSHA256(jp);
          this.componente.grabar();
        }
      });
      setTimeout(() => {
        const dialog = document.querySelector('div.p-dialog');
        const messageDiv = dialog?.querySelector('.p-dialog-content');
        if (messageDiv) {
          messageDiv.innerHTML = `
              <div class="f-datacontent grid grid-cols-12 gap-1 mb-2">
                <div class="col-span-12">Está seguro que desea ${this.etiqueta.toLowerCase()} la transacción. ?</div>
                <div class="grid grid-cols-12 col-span-12 gap-1 mb-1">
                  <div class="col-span-12">
                    <label for="ju" class="f-outputlabel required">Usuario</label>
                  </div>
                  <div class="col-span-12">
                    <input class="!w-full" class="w-full p-inputtext p-component p-variant-filled" type="text" pInputText id="ju" name="ju" maxlength="20"
                            onkeyup="event.target.value = event.target.value?.toUpperCase()"
                            onkeydown="event.target.value = event.target.value?.toUpperCase()" required autocomplete="new-password" variant="filled" />
                  </div>
                </div>
                <div class="grid grid-cols-12 col-span-12 gap-1 mb-1">
                  <div class="col-span-12">
                    <label for="jp" class="f-outputlabel required">Password</label>
                  </div>
                  <div class="col-span-12">
                    <input class="!w-full" class="w-full p-inputtext p-component p-variant-filled" pInputText type="password" id="jp" name="jp" maxlength="20" required autocomplete="new-password" variant="filled" />
                  </div>
                </div>
              </div>`;
          document.getElementById('ju')?.focus();
        }
      }, 0);
    } else {
      this.confirmationService.confirm({
        message: `Está seguro que desea ${this.etiqueta.toLowerCase()} la transacción. ?`,
        // header: 'Clave de Autorización',
        acceptLabel: 'Sí',
        rejectLabel: 'No',
        acceptIcon: 'pi pi-check',
        rejectIcon: 'pi pi-times',
        accept: () => {
          this.componente.grabar();
        }
      });
    }
  }

  onSubmit() {
    if (this.solicitarClave) {
      this.componente.rqMantenimiento.cusuarioreverso = this.usuario.toUpperCase();
      this.componente.rqMantenimiento.pwdreverso = CimaUtil.hashSHA256(this.password);
      this.componente.rqMantenimiento.comentarioreverso = this.descripcion;
      this.componente.rqMantenimiento.validarcredenciales = true;
      this.componente.grabar();
      this.mostrarDialogoGenerico = false;
    } else {
      this.componente.rqMantenimiento.cusuarioreverso = this.usuario.toUpperCase();
      this.componente.grabar();
      this.mostrarDialogoGenerico = false;
    }
  }

}
