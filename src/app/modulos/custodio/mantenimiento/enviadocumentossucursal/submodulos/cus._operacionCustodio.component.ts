import { Component, OnInit, AfterViewInit, ViewChild, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { SelectItem } from 'primeng/api';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-operacion-custodio',
  templateUrl: 'cus._operacionCustodio.html',
  standalone: true,
  imports: [SharedModule]
})
export class CusOperacionCustodioComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formulario', { static: true }) formularioSolicitud: NgForm;

  @Output() onCrearDetalle: EventEmitter<any> = new EventEmitter();
  @Output() onLimpiarDetalle: EventEmitter<any> = new EventEmitter();

  public lregistrosConsulta: any[] = [];
  private lclasegarantia: SelectItem[] = [{ value: null, label: '...' }];
  private lestatus: SelectItem[] = [{ value: null, label: '...' }];

  public todos = false;

  public esPagare = true;

  public esContrato: boolean = true;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcusDocumento', 'TCUSDOCUMENTO', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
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
    this.encerarConsulta();
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cdocumento', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona = t.cpersona and i.pk.ccompania = 1 ');
    consulta.addSubquery('TperPersonaDetalle', 'csocio', 'csocio', 'i.pk.cpersona=t.cpersona');
    consulta.addSubquery('TperPersonaDetalle', 'identificacion', 'identificacion', 'i.pk.cpersona=t.cpersona');
    consulta.addSubquery('TcarOperacion', 'montooriginal', 'montooriginal', 'i.pk=t.pk.cdocumento');
    consulta.addSubquery('TgarOperacionAvaluo', 'valoravaluo', 'montooriginalgarantia', 'i.pk = t.pk.cdocumento');
    consulta.addSubquery('TcarOperacion', 'cestatus', 'cestatus', 'i.pk=t.pk.cdocumento');
    consulta.addSubquery('TgarOperacion', 'cestatus', 'cestatusgarantia', 'i.pk = t.pk.cdocumento');
    consulta.addSubquery('TcarOperacion', 'clasegarantiacdetalle', 'clasegarantiacdetalle', 'i.pk=t.pk.cdocumento');

    if (this.esContrato) {
      consulta.addSubquery('TtcrOperacion', 'cupoautorizado', 'montocontrato', 'i.pk=t.pk.cdocumento');
      consulta.addSubquery('TtcrOperacion', 'cestatus', 'cestatuscontrato', 'i.pk = t.pk.cdocumento');
      consulta.addSubquery('TtcrOperacion', 'numerocuenta', 'numerocuentacontrato', 'i.pk = t.pk.cdocumento');
    }

    consulta.addSubqueryPorSentencia(`select distinct c.clasegarantiacdetalle from TcarOperacion c inner join TcarOperacionGarantia g on c.pk = g.pk.coperacion where g.pk.coperaciongarantia = t.pk.cdocumento and c.cestatus in ('VIG', 'VEN', 'CAS') and g.fregistro = (select max(x.fregistro) from TcarOperacionGarantia x where x.pk.coperaciongarantia = t.pk.cdocumento)`, 'clasegarantiacdetallegarantia')
    consulta.cantidad = 10000;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
    delete this.mfiltrosesp.pk_cdocumento;
    this.mfiltrosesp.cestatus = `in('REC','DNU','DNS')`;
    this.mfiltros.pk_ctipodocumento = this.mcampos.ctipodocumento;
    if (this.tran == 15 && (this.mcampos.ctipodocumento == 'PG')) {
      let mfilCancelados = 'between ' + this.fechaToInteger(this.mcampos.finicio) + ' and ' + this.fechaToInteger(this.mcampos.ffin);
      this.mfiltrosesp.pk_cdocumento = `in(Select i.pk from TcarOperacion i inner join TcusDocumento d on d.pk.cdocumento = i.pk where d.cestatus in('REC','DNU','DNS') and i.cestatus = 'CAN' and i.fcancelacion ${mfilCancelados} )`
    }

    if (this.mcampos.ctipodocumento !== 'PD' && this.mcampos.ctipodocumento !== 'HT' && this.mcampos.ctipodocumento !== 'FG' && this.tran !== 15) {
      this.mfiltrosesp.fcustodiorecepta = 'between ' + this.fechaToInteger(this.mcampos.finicio) + ' and ' + this.fechaToInteger(this.mcampos.ffin);
    }

    if (this.tran === 15 && (this.mcampos.ctipodocumento === 'HT' || this.mcampos.ctipodocumento === 'PD' || this.mcampos.ctipodocumento === 'FG')) {
      this.mfiltrosesp.pk_cdocumento = `not in(select i.pk.coperaciongarantia from TcarOperacionGarantia i inner join TcarOperacion o on i.pk.coperacion = o.pk WHERE o.cestatus IN ('CAS', 'VIG', 'APR', 'VEN'))`
    }

    if (this.tran == 12) {
      if (this.mcampos.ctipodocumento === 'PG') {
        this.mfiltrosesp.pk_cdocumento = `in(Select i.pk from TcarOperacion i inner join TcusDocumento d on d.pk.cdocumento = i.pk where d.cestatus in('REC','DNU','DNS') and i.cagencia = ${this.mcampos.cagenciaope} and i.csucursal = ${this.mcampos.csucursalope} )`
      } else
        if (this.mcampos.ctipodocumento === 'CN') {
          this.mfiltrosesp.pk_cdocumento = `in(Select i.pk from TtcrOperacion i inner join TcusDocumento d on d.pk.cdocumento = i.pk where d.cestatus in('REC','DNU','DNS') and d.cagencia = ${this.mcampos.cagenciaope} and d.csucursal = ${this.mcampos.csucursalope} )`
        }
        else {
          this.mfiltrosesp.pk_cdocumento = `in(Select i.pk from TgarOperacion i inner join TcusDocumento d on d.pk.cdocumento = i.pk where d.cestatus in('REC','DNU','DNS') and d.cagencia = ${this.mcampos.cagenciaope} and d.csucursal = ${this.mcampos.csucursalope} )`
        }

    }
  }

  validaFiltrosConsulta(): boolean {
    let validaTranTipoDoc: boolean = (this.mcampos.ctipodocumento === 'PD' || this.mcampos.ctipodocumento === 'HT' || this.mcampos.ctipodocumento === 'FG');
    if (this.tran == 12 && this.estaVacio(this.mcampos.cusuario)) {
      this.mostrarMensajeError('SELECCIONE USUARIO A ENVIAR DOCUMENTOS');
      return false;
    }
    if (this.tran != 12) {
      if (this.estaVacio(this.mfiltros.csucursal) || this.estaVacio(this.mfiltros.cagencia)) {
        this.mostrarMensajeError('SELECCIONE SUCURSAL Y AGENCIA A ENVIAR DOCUMENTOS');
        return false;
      }
    }
    if (this.estaVacio(this.mcampos.ctipodocumento)) {
      this.mostrarMensajeError('SELECCIONE TIPO DE DOCUMENTO');
      return false;
    }
    if (this.tran == 12 && this.estaVacio(this.mcampos.cmotivo)) {
      this.mostrarMensajeError('SELECCIONE MOTIVO');
      return false;
    }
    if (this.tran == 12 && (this.estaVacio(this.mcampos.csucursalope) || this.estaVacio(this.mcampos.cagenciaope))) {
      this.mostrarMensajeError('SELECCIONE SUCURSAL Y AGENCIA QUE PERTENECE EL DOCUMENTO');
      return false;
    }
    if (!validaTranTipoDoc) {
      if (this.estaVacio(this.mcampos.finicio) || this.estaVacio(this.mcampos.ffin)) {
        this.mostrarMensajeError('INGRESE RANGO DE FECHA');
        return false;
      }
    }

    return true;
  }

  // validaObservacion(): boolean {    
  //   if (this.tran == 12 && this.estaVacio(this.mcampos.obsentregafuncionario)) {
  //     this.mostrarMensajeError('INGRESE LA OBSERVACION');
  //     return false;
  //   }
  //   return true;
  // }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    if (resp.cod == 'OK') {
      this.aggLabelTransferencia(this.lregistros);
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
    if (this.tran == 12) {
      reg.motivocdetalle = this.mcampos.cmotivo;
      reg.cinstfinanciera = this.mcampos.cinstfinanciera;
      reg.motivoccatalogo = 700;
      reg.obsentregafuncionario = this.mcampos.obsentregafuncionario;
    }
    this.onCrearDetalle.emit(reg);
  }

  seleccionarTodos() {
    if (this.todos == true) {
      this.onLimpiarDetalle.emit();
    }
    for (const i in this.lregistrosConsulta) {
      if (this.lregistrosConsulta.hasOwnProperty(i)) {
        this.lregistrosConsulta[i].mdatos.enviasucursal = this.todos;
        this.lregistrosConsulta[i].motivocdetalle = this.mcampos.cmotivo;
        this.lregistrosConsulta[i].cinstfinanciera = this.mcampos.cinstfinanciera;
        this.lregistrosConsulta[i].motivoccatalogo = 700;
        this.lregistrosConsulta[i].obsentregafuncionario = this.mcampos.obsentregafuncionario;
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

  aggLabelTransferencia(lreg: any) {
    for (let reg of lreg) {
      if (this.esPagare && this.mcampos.ctipodocumento == 'PG') {
        reg.mdatos.lblClaseGarantia = this.mostrarLabelTabla(reg.mdatos.clasegarantiacdetalle, this.lclasegarantia);
        reg.mdatos.lblEstatus = this.mostrarLabelTabla(reg.mdatos.cestatus, this.lestatus);
      } else if (this.esContrato && this.mcampos.ctipodocumento == 'CN') {
        reg.mdatos.lblClaseGarantia = '';//por defecto
        reg.mdatos.lblEstatus = this.muestraEstatusOperacion(reg.mdatos.cestatuscontrato);
      } else {
        reg.mdatos.lblClaseGarantia = this.mostrarLabelTabla(reg.mdatos.clasegarantiacdetallegarantia, this.lclasegarantia);
        reg.mdatos.lblEstatus = this.mostrarLabelTabla(reg.mdatos.cestatusgarantia, this.lestatus);
      }
    }
  }

  muestraEstatusOperacion(estatus: any) {
    let descripcion = '';
    switch (estatus) {
      case 'REC':
        descripcion = 'RECIBIDO';
        break;
      case 'ESO':
        descripcion = 'ENTREGADO A SOCIO';
        break;
      case 'ENT':
        descripcion = 'ENTREGADO';
        break;
      case 'APR':
        descripcion = 'APROBADO';
        break;
      default:
        descripcion = '';
        break;
    }
    return descripcion;
  }
}