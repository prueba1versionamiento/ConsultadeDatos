import { Component, OnInit, AfterViewInit, ViewChild, } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConfirmationService } from 'primeng/api';
import { LovConsolidacionComponent } from '../../lov/consolidacion/componentes/lov.consolidacion.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-compensacion',
  templateUrl: 'consolidacion.html',
  standalone: true,
  imports: [SharedModule, LovConsolidacionComponent]
})
export class ConsolidacionCuentaContableComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovConsolidacionComponent, { static: false })
  private lovConsolidacion: LovConsolidacionComponent;

  public maxDateValue: Date = new Date();

  constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
    super(router, appService, 'Abstract', 'COMPENSACIONINTERSUC', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    let fInicio = this.integerToDate(this.fechaactualinteger);
    fInicio.setDate(fInicio.getDate() - 1);
    this.maxDateValue = fInicio;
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
    let mensaje = 'ESTA SEGURO QUE DESEA EJECUTAR EL CONSOLIDADO DE CUENTAS CONTABLES?';

    this.rqMantenimiento.fcompensacion = this.fechaToInteger(this.mcampos.consolidacion);
    this.rqMantenimiento.ccuentaorigen = this.mcampos.ccuentaorigen;
    this.rqMantenimiento.compensacion = this.mcampos.compensacion;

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

  /**Muestra lov de catalogos detalle */
  mostrarLovConsolidacion(): void {

    this.lovConsolidacion.consultar();
    this.lovConsolidacion.showDialog();
  }

  /**Retorno de lov de catalogos detalle */
  fijarLovConsolidacionSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.ccuentaorigen = reg.registro.ccuentaorigen;
      this.mcampos.compensacion = reg.registro.ccuentaconsolidacion;
      this.mcampos.ncuentaorigen = reg.registro.mdatos.ncuentaorigen;
    }
  }


}
