import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovOperacionVistaComponent } from '../../../../vista/lov/operacion/componentes/lov.operacionVista.component';

import { OperacionComponent } from './_operacion.component';
import { LovOperPlazoComponent } from '@cima/modulos/plazo/lov/oper/componentes/lov.operPlazo.component';
import { SharedModule } from '../../../../../util/shared/shared.module';

@Component({
  selector: 'app-condiciones-renovacion',
  templateUrl: 'condicionesRenovacion.html',
  standalone: true,
  imports: [SharedModule, LovOperPlazoComponent, LovOperacionVistaComponent, OperacionComponent]
})
export class CondicionesRenovacionComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovOperPlazoComponent, { static: false })
  private lovOperacion: LovOperPlazoComponent;

  @ViewChild(LovOperacionVistaComponent, { static: false })
  private lovOperacionVista: LovOperacionVistaComponent;

  @ViewChild(OperacionComponent, { static: false })
  operacion: OperacionComponent;

  public lfrecuenciainteres: SelectItem[] = [{ label: '...', value: null }];

  public pagoVencimiento = true;
  private esincremento = false;

  public deshabilitarCondicionesEspeciales: boolean = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TplaOperacionRenovacion', 'RENOVACION', true);
  }

  ngOnInit() {
    this.componentehijo = this;
    this.consultarCatalogos();
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
  }

  selectRegistro(registro: any) {
    // No existe para el padre
    super.selectRegistro(registro);
  }

  crearNuevo() {
    // No existe para el padre
  }

  actualizar() {
    super.actualizar();
  }

  eliminar() {
    // No existe para el padre
  }

  cancelar() {
    // No existe para el padre
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta() {
    this.fijarFiltrosConsulta();

    // Consulta datos.
    const conOpoeracion = this.operacion.crearDtoConsulta();
    this.addConsultaPorAlias(this.operacion.alias, conOpoeracion);

    const consulta = super.crearConsulta(this.entityBean, 'N', null, this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    this.addConsultaPorAlias(this.alias, consulta);
    return consulta;

  }

  private fijarFiltrosConsulta() {
    // this.mfiltros.pk = this.mcampos.coperacion;
    this.mfiltrosigual.pk = this.mcampos.coperacion;
    this.operacion.fijarFiltrosConsulta(this.mcampos.coperacion);
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.postQueryEntityBean(resp);
    this.operacion.postQuery(resp);
    if (this.lregistros.length > 0) {
      this.actualizarFrecuencia(this.operacion.registro.cfrecuecia);
    }
  }

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    if (this.estaVacio(this.mcampos.coperacion)) {
      super.mostrarMensajeError('NÚMERO DE CERTIFICADO DE DEPÓSITO OBLIGATORIO');
      return;
    }

    if (this.estaVacio(this.operacion.registro.renovable)) {
      super.mostrarMensajeError('MARQUE SI EL CERTIFICADO DE DEPÓSITO ES RENOVABLE');
      return;
    }
    if ((!this.estaVacio(this.registro.incremento) && this.registro.incremento > 0 && this.estaVacio(this.registro.copervistaincremento))
      || ((this.estaVacio(this.registro.incremento) || this.registro.incremento <= 0) && !this.estaVacio(this.registro.copervistaincremento))) {
      super.mostrarMensajeError('PARA INCREMNTAR EL MONTO DE LA PÓLIZA ES OBLIGATORIO EL MONTO A INCREMNTAR Y LA CUENTA VISTA A REALIZAR EL DÉBITO');
      return;
    }
    if ((!this.estaVacio(this.registro.disminucion) && this.registro.disminucion > 0 && this.estaVacio(this.registro.copervistadisminucion))
      || ((this.estaVacio(this.registro.disminucion) || this.registro.disminucion <= 0) && !this.estaVacio(this.registro.copervistadisminucion))) {
      super.mostrarMensajeError('PARA DISMINUIR EL MONTO DE LA PÓLIZA ES OBLIGATORIO EL MONTO A DISMINUIR Y LA CUENTA VISTA A REALIZAR EL CRÉDITO');
      return;
    }

    this.selectRegistro(this.registro);
    this.actualizar();
    this.operacion.selectRegistro(this.operacion.registro);
    this.operacion.actualizar();

    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    super.grabar({ multiplecommit: false });
  }

  public crearDtoMantenimiento() {
    this.registro.pk = this.mcampos.coperacion;
    this.formvalidado = true;
    this.deshabilitarEdicion();
    super.addMantenimientoPorAlias(this.alias, this.getMantenimiento(1));
    super.addMantenimientoPorAlias(this.operacion.alias, this.operacion.getMantenimiento(2));
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
    this.operacion.postCommit(resp);
  }

  /**
* La consulta se ejecuta en lov de operaciones vista.
*/
  public manejarDatosLovOperacionPlazo(resp: any) {
    if (resp.cod !== 'OK') {
      return;
    }
    this.mcampos.coperacion = resp.OPERACION[0].coperacion;
    this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
    this.mcampos.cpersona = resp.OPERACION[0].cpersona;
    this.consultar();
  }

  /**Muestra lov de operaciones de cartera. */
  mostrarLovOperacionPlazo(): void {
    this.lovOperacion.mfiltros.cestatus = 'VIG';
    this.lovOperacion.showDialogPersona();
  }

  /**Retorno de lov de operacion. */
  fijarLovOperacionPlazoSelec(reg: any): void {
    this.limpiarMensajes();
    this.mcampos.coperacion = reg.registro.coperacion;
    this.mcampos.cmoneda = reg.registro.cmoneda;
    this.mcampos.cpersona = reg.registro.mcampos.cpersona;
    this.consultar();
  }

  /***************************************************************************** */

  /**Muestra lov de operaciones de vista para debito por incremento. */
  mostrarLovOperVista(): void {
    if (this.estaVacio(this.mcampos.cpersona)) {
      this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
      return;
    }
    this.lovOperacionVista.rqConsulta.permitedebitoscreditos = '1';
    this.lovOperacionVista.mfiltrosesp.cestatus = 'in (\'ACT\',\'INA\')';
    this.lovOperacionVista.mfiltros.cpersona = this.mcampos.cpersona;

    if (!this.lovOperacionVista.consulto) {
      this.lovOperacionVista.consultar();
    }
    this.lovOperacionVista.showDialog();
  }

  /**Muestra lov de operaciones de vista para debito por incremento. */
  mostrarLovOperIncremento(): void {
    this.esincremento = true;
    this.mostrarLovOperVista();
  }

  /**Muestra lov de operaciones de vista para credito por disminucion. */
  mostrarLovOperDisminucion(): void {
    this.esincremento = false;
    this.mostrarLovOperVista();
  }

  /**Retorno de lov de operacion a la vista debito disminucion. */
  fijarLovOperVistaSelec(reg: any): void {
    if (this.esincremento) {
      this.registro.copervistaincremento = reg.registro.coperacion;
    } else {
      this.registro.copervistadisminucion = reg.registro.coperacion;
    }

  }

  public actualizarFrecuencia(cfrecuencia: any) {
    this.registro.numerocuotas = null;
    this.registro.plazo = null;
    if (!this.estaVacio(cfrecuencia) && cfrecuencia === 0) {
      this.pagoVencimiento = true;
      this.registro.numerocuotas = 1;
    } else {
      this.pagoVencimiento = false;
    }
  }

  public actualizaFrecuencia() {
    this.actualizarFrecuencia(this.registro.cfrecuecia);
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultaFrec = super.crearConsulta('TgenFrecuencia', 'Y', 't.nombre', {}, {});
    consultaFrec.cantidad = 100;
    this.addConsultaCatalogos('FRECUENCIAS', consultaFrec, this.lfrecuenciainteres, super.llenaListaCatalogo, 'pk');

    this.ejecutarConsultaCatalogos();
  }

}
