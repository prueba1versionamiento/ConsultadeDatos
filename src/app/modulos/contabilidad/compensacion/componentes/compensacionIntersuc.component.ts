import { Component, OnInit, AfterViewInit, ViewChild, } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConfirmationService } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-compensacion',
  templateUrl: 'compensacionIntersuc.html',
  standalone: true,
  imports: [SharedModule]
})
export class CompensacionIntersucursalComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public escierreejercicio = false;

  constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
    super(router, appService, 'Abstract', 'COMPENSACIONINTERSUC', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    if (this.tran === 21 || this.tran === 23) {
      this.escierreejercicio = true;
    }
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    // NO APLICA
  }

  actualizar() {
    // NO APLICA
  }

  eliminar() {
    // NO APLICA
  }

  cancelar() {
    // NO APLICA
  }

  public selectRegistro(registro: any) {
    // NO APLICA
  }

  // Inicia CONSULTA *********************
  consultar() {
    // NO APLICA
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    // NO APLICA
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    let mensaje = 'ESTA SEGURO QUE DESEA EJECUTAR LA COMPENSACIÓN INTERSUCURSAL?';
    if (this.tran === 23) {
      mensaje = 'ESTA SEGURO QUE DESEA EJECUTAR LA ANULACIÓN CIERRE DEL EJERCICIO?';
    } else if (this.tran === 21) {
      mensaje = 'ESTA SEGURO QUE DESEA EJECUTAR EL CIERRE DEL EJERCICIO?';
    } else {
      this.rqMantenimiento.fcompensacion = this.fechaToInteger(this.mcampos.fcompensacion);
    }
    this.confirmationService.confirm({
      message: mensaje,
      header: 'Confirmación',
      acceptLabel: 'Sí',
      rejectLabel: 'No',
      acceptIcon: 'pi pi-check',
      rejectIcon: 'pi pi-times',
      accept: () => {
        this.lmantenimiento = [];
        super.grabar({ multiplecommit: false });
      }
    });
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }


}
