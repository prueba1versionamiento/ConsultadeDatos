import { Component, OnInit, AfterViewInit, DoCheck } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-debitos',
  template: ``,
  standalone: true
})
export class DebitosComponent extends BaseComponent implements OnInit, AfterViewInit, DoCheck {

  public ltiposdebito: SelectItem[] = [];

  public valorDebito: number = null;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TplaSolicitudAperturaCuenta', 'DEBITOCUENTAS', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
    this.mcampos.camposfecha.finiciopagos = null;
    this.ltiposdebito.push({ label: 'OPERACION VISTA', value: 'V' });
    this.ltiposdebito.push({ label: 'CUENTA CONTABLE', value: 'C' });
  }

  ngAfterViewInit() {
  }

  ngDoCheck(): void {
    if (this.lregistros.length == 0) {
      this.registro.valor = this.valorDebito;
    }
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.debito = 'V';
  }

  actualizar() {
    this.consultarValidacionSaldo();
  }

  eliminar() {
    super.eliminar();
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {

  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.secuencia', this.mfiltros, this.mfiltrosesp);
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {

  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {

  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  public enceraCamposDebitos() {
    this.registro.ccuenta = null;
    this.registro.coperacionvista = null;
  }

  private consultarValidacionSaldo() {

    const rqConsulta: any = new Object();
    rqConsulta.CODIGOCONSULTA = 'CONSULTASALDODISPONIBLE';
    rqConsulta.coperacion = this.registro.coperacionvista;

    this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe(
        resp => {
          this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
          if (resp.cod !== 'OK') {
            return;
          }

          if (resp.saldoDisponible < this.registro.valor) {
            this.mostrarMensajeError("EL SALDO DISPONIBLE ES INFERIOR AL MONTO DEL DEBITO INGRESADO")
            return;
          }

          super.actualizar();

        },
        error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        });
  }

}
