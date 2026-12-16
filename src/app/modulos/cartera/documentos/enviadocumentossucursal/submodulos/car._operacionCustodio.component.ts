import { Component, OnInit, AfterViewInit, ViewChild, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { SelectItem } from 'primeng/api';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-car-operacion-custodio',
  templateUrl: 'car._operacionCustodio.html',
  standalone: true,
  imports: [SharedModule]
})
export class CarOperacionCustodioComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formulario', { static: true }) formularioSolicitud: NgForm;

  @Output() onCrearDetalle: EventEmitter<any> = new EventEmitter();
  @Output() onLimpiarDetalle: EventEmitter<any> = new EventEmitter();

  public lregistrosConsulta: any[] = [];

  private lclasegarantia: SelectItem[] = [{ value: null, label: '...' }];
  private lestatus: SelectItem[] = [{ value: null, label: '...' }];

  public todos = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcarOperacionCustodio', 'TCAROPERACIONCUSTODIO', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
    if (this.mod == 37) {
      this.entityBean = 'TtcrOperacionCustodio';
      this.alias = 'TTCROPERACIONCUSTODIO'
    }
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
  }

  crearNuevo() {
    super.crearNuevo();
  }

  actualizar() {
    super.actualizar();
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
    this.rqConsulta.CODIGOCONSULTA = 'PAGARE_SIN_ENVIAR';

    if (this.mod === 37) {
      this.rqConsulta.CODIGOCONSULTA = 'CONTRATO_SIN_ENVIAR';
    }

    this.rqConsulta.mdatos.ctipodocumento = this.mcampos.ctipodocumento;
    this.rqConsulta.mdatos.finicio = this.fechaToInteger(this.mcampos.finicio);
    this.rqConsulta.mdatos.ffin = this.fechaToInteger(this.mcampos.ffin);
    super.consultar();
  }

  validaFiltrosConsulta(): boolean {
    if (this.estaVacio(this.mcampos.ctipodocumento)) {
      this.mostrarMensajeError('SELECCIONE TIPO DE ARCHIVO');
      return false;
    }
    if (this.estaVacio(this.mcampos.finicio) || this.estaVacio(this.mcampos.ffin)) {
      this.mostrarMensajeError('INGRESE RANGO DE FECHA');
      return false;
    }
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    if (resp.cod == 'OK') {
      this.lregistrosConsulta = [...this.lregistros];
      this.onLimpiarDetalle.emit();
    }
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
  }

  validaGrabar() {
    return true
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  enviarRegistro(reg) {
    if (reg.mdatos.enviasucursal == false || reg.mdatos.enviasucursal == 0) {
      this.todos = false;
    }
    this.aggLabelTransferencia(reg);
    this.onCrearDetalle.emit(reg);
  }

  seleccionarTodos() {
    if (this.todos == true) {
      this.onLimpiarDetalle.emit();
    }
    for (const i in this.lregistrosConsulta) {
      if (this.lregistrosConsulta.hasOwnProperty(i)) {
        this.lregistrosConsulta[i].mdatos.enviasucursal = this.todos;
        this.aggLabelTransferencia(this.lregistrosConsulta[i]);
        this.onCrearDetalle.emit(this.lregistrosConsulta[i]);
      }
    }
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultaEstatus = super.crearConsulta('TcarEstatus', 'Y', 't.nombre', null, null);
    consultaEstatus.cantidad = 20;
    this.addConsultaCatalogos('ESTATUS', consultaEstatus, this.lestatus, super.llenaListaCatalogo, 'pk');


    const mfiltrosClaseGarantia: any = { pk_ccatalogo: 9380, activo: true };
    const consultaClaseGarantia = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, mfiltrosClaseGarantia);
    consultaClaseGarantia.cantidad = 20;
    this.addConsultaCatalogos('CLASEGARANTIA', consultaClaseGarantia, this.lclasegarantia, super.llenaListaCatalogo, 'pk.cdetalle');

    this.ejecutarConsultaCatalogos();
  }

  public mostrarLabelTabla(pk: string, lcatalogos: SelectItem[]): string {
    let [obj] = lcatalogos.filter(o => { return o.value == pk });
    return (this.estaVacio(obj)) ? '' : obj.label;
  }

  aggLabelTransferencia(reg: any) {
    reg.mdatos.lblClaseGarantia = this.mostrarLabelTabla(reg.mdatos.clasegarantiacdetalle, this.lclasegarantia);
    reg.mdatos.lblEstatus = this.mostrarLabelTabla(reg.mdatos.cestatus, this.lestatus);
  }

}