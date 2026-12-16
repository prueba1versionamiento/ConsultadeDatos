import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovDocumentoTransferenciaComponent } from '../../../lov/lovdocumentotransferencia/componentes/lov.documentoTransferencia.component';
import { CustodioDocumentoComponent } from '../submodulos/_custodioDocumento.component';
import { SelectItem } from 'primeng/api';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-recepcion-documentos-sucursal',
  templateUrl: 'recepcionDocumentosSucursal.html',
  standalone: true,
  imports: [SharedModule, LovDocumentoTransferenciaComponent, JasperModule, CustodioDocumentoComponent],
})
export class RecepcionDocumentosSucursalComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('reporteRecepcionDocCus', { static: false })
  public jasper: JasperComponent;

  @ViewChild(LovDocumentoTransferenciaComponent, { static: false })
  private lovdocumentoTransaccion: LovDocumentoTransferenciaComponent;

  @ViewChild(CustodioDocumentoComponent, { static: true })
  private custodioDocumentoComponente: CustodioDocumentoComponent;

  public todos = false;

  private lclasegarantia: SelectItem[] = [{ value: null, label: '...' }];
  private lestatus: SelectItem[] = [{ value: null, label: '...' }];

  public esPagare: boolean = false;

  public esContrato: boolean = false;

  private totalmonto = 0.00;

  private lregistrosleght = 0;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcusTransferenciaDetalle', 'LTRANSFDETALLE', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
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
    this.custodioDocumentoComponente.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 'pk.fingreso', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.addSubquery('TcusTipoDocumento', 'nombre', 'ndocumento', 'i.pk=t.pk.ctipodocumento');
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona=t.cpersona');
    consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.csucursal=t.csucursal');
    consulta.addSubquery('TperPersonaDetalle', 'csocio', 'csocio', 'i.pk.cpersona=t.cpersona');
    consulta.addSubquery('TperPersonaDetalle', 'identificacion', 'identificacion', 'i.pk.cpersona=t.cpersona');
    consulta.addSubquery('TcarOperacion', 'montooriginal', 'montooriginal', 'i.pk=t.pk.coperacion');
    consulta.addSubquery('TgarOperacionAvaluo', 'valoravaluo', 'montooriginalgarantia', 'i.pk = t.pk.coperacion');
    consulta.addSubquery('TcarOperacion', 'cestatus', 'cestatus', 'i.pk=t.pk.coperacion');
    consulta.addSubquery('TgarOperacion', 'cestatus', 'cestatusgarantia', 'i.pk = t.pk.coperacion');
    consulta.addSubquery('TcarOperacion', 'clasegarantiacdetalle', 'clasegarantiacdetalle', 'i.pk=t.pk.coperacion');

    if (this.esContrato) {
      consulta.addSubquery('TtcrOperacion', 'cupoautorizado', 'montocontrato', 'i.pk=t.pk.coperacion');
      consulta.addSubquery('TtcrOperacion', 'cestatus', 'cestatuscontrato', 'i.pk = t.pk.coperacion');
      consulta.addSubquery('TtcrOperacion', 'numerocuenta', 'numerocuentacontrato', 'i.pk = t.pk.coperacion');
    }


    consulta.addSubqueryPorSentencia(`select distinct c.clasegarantiacdetalle from TcarOperacion c inner join TcarOperacionGarantia g on c.pk = g.pk.coperacion where g.pk.coperaciongarantia = t.pk.coperacion and c.cestatus in ('VIG', 'VEN', 'CAS') and g.fregistro = (select max(x.fregistro) from TcarOperacionGarantia x where x.pk.coperaciongarantia = t.pk.coperacion)`, 'clasegarantiacdetallegarantia')
    consulta.cantidad = 5000;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
    this.custodioDocumentoComponente.mfiltrosigual.pk_ctipodocumento = this.mcampos.ctipodocumento;
    this.custodioDocumentoComponente.mfiltrosesp.pk_cdocumento = ` in(select i.pk.coperacion from TcusTransferenciaDetalle i where i.pk.fingreso = ${this.mfiltrosigual.pk_fingreso} and i.pk.cusuarioorigen = '${this.mfiltrosigual.pk_cusuarioorigen}' and i.pk.secuencia = ${this.mfiltrosigual.pk_secuencia} and i.pk.ctipodocumento = '${this.mcampos.ctipodocumento}' ) `;
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    this.lregistros = this.lregistros.map(o => {
      o.mdatos.recibedocumento = false;
      return o
    });
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    if (this.estaVacio(this.mcampos.fingreso) || this.estaVacio(this.mcampos.cusuarioorigen) || this.estaVacio(this.mcampos.secuencia)) {
      return this.mostrarMensajeError('SELECCIONAR TRANSFERENCIA');
    }
    this.lmantenimiento = []; // Encerar Mantenimiento

    this.rqMantenimiento.fingreso = this.mcampos.fingreso;
    this.rqMantenimiento.cusuarioorigen = this.mcampos.cusuarioorigen;
    this.rqMantenimiento.secuencia = this.mcampos.secuencia;
    this.rqMantenimiento.ctipodocumento = this.mcampos.ctipodocumento;

    const [sinDetalles] = this.lregistros.filter(o => { return o.mdatos.recibedocumento == false && (o.observacionrechazo == undefined || o.observacionrechazo == null || o.observacionrechazo.trim().length <= 0) });

    if (!this.estaVacio(sinDetalles)) {
      this.mostrarMensajeError('EL DOCUMENTO CON CÓDIGO DE OPERACIÓN: ' + sinDetalles.pk.coperacion + ' NO TIENE OBSERVACIÓN');
      return;
    }
    // Los registros de la consulta se mapea para enviar solo datos relevantes
    this.rqMantenimiento.lactualizaoperaciones = this.lregistros.map(o => { return { recibedocumento: o.mdatos.recibedocumento, cdocumento: o.pk.coperacion, ctipodocumento: o.pk.ctipodocumento, cusuarioorigen: o.pk.cusuarioorigen, fingreso: o.pk.fingreso, secuencia: o.pk.secuencia, observacionrechazo: o.observacionrechazo } });

    super.addMantenimientoPorAlias(this.alias, this.getMantenimiento(1));

    if (this.estaVacio(this.custodioDocumentoComponente.lregistros)) {
      this.custodioDocumentoComponente.crearMasivaRegistros(this.lregistros);
    }
    super.addMantenimientoPorAlias(this.custodioDocumentoComponente.alias, this.custodioDocumentoComponente.getMantenimiento(2));
    super.grabar({ multiplecommit: false });
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
    this.custodioDocumentoComponente.postCommit(resp);
  }

  /**Muestra lov de Documentos Transferencia */
  mostrarLovDocumentoTransferencia(): void {
    this.lovdocumentoTransaccion.mfiltros.estatus = 'I';
    this.lovdocumentoTransaccion.mfiltrosigual.cusuariodestino = this.appService.dtoServicios.mradicacion.cusuario;
    this.lovdocumentoTransaccion.showDialog();
  }

  /**Retorno de lov Documentos Transferencia. */
  fijarLovDocumentoTransferenciaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltrosigual.pk_fingreso = reg.registro.fingreso;
      this.mfiltrosigual.pk_cusuarioorigen = reg.registro.cusuarioorigen;
      this.mfiltrosigual.pk_secuencia = reg.registro.secuencia;
      this.mcampos = { ...reg.registro };

      const tipoDoc = this.lovdocumentoTransaccion.mcampos.ctipodocumento;
      this.esPagare = !this.estaVacio(tipoDoc) && tipoDoc === 'PG';
      this.esContrato = !this.esPagare && !this.estaVacio(tipoDoc) && tipoDoc === 'CN';

      this.consultar();
    }
  }

  enviarRegistro(reg) {
    if (reg.mdatos.recibedocumento == false || reg.mdatos.recibedocumento == 0) {
      this.todos = false;
    }
    if (!this.estaVacio(this.custodioDocumentoComponente.lregistros)) {
      this.custodioDocumentoComponente.actualizarRegistros(reg);
    }
    this.sumarMontos(this.lregistros);
  }

  seleccionarTodos() {
    this.lregistros.forEach(reg => {
      reg.mdatos.recibedocumento = this.todos;
      if (!this.estaVacio(this.custodioDocumentoComponente.lregistros)) {
        this.custodioDocumentoComponente.actualizarRegistros(reg);
      }
    });
    this.sumarMontos(this.lregistros);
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


  public descargarReporte(): void {

    if (this.estaVacio(this.mfiltrosigual.pk_fingreso)) {
      this.mostrarMensajeError('NO HA SELECCIONADO NINGÚN DOCUMENTO A RECIBIR');
      return;
    }

    if (this.esPagare) {
      this.jasper.nombreReporteJasper = '43/report_rec_doc_custodio_pagare';
    } else if (this.esContrato) {
      this.jasper.nombreReporteJasper = '43/report_rec_doc_custodio_pagare';
    } else {
      this.jasper.nombreReporteJasper = '43/report_rec_doc_custodio_hipoteca';
    }
    this.jasper.nombreArchivo = 'REPORTE_RECEPCION_DOC_CUSTODIO' + this.appService.dtoServicios.mradicacion.fcontable;

    this.jasper.parametros.finicio = this.mfiltrosigual.pk_fingreso;
    this.jasper.parametros.cusuarioorigen = this.mfiltrosigual.pk_cusuarioorigen;
    this.jasper.parametros.csecuencia = this.mfiltrosigual.pk_secuencia;

    this.jasper.generaReporteCore();
  }

  sumarMontos(lreg: any) {
    this.totalmonto = 0.00;
    this.lregistrosleght = 0;
    for (let reg of lreg) {
      if (reg.mdatos.recibedocumento) {
        if (this.esPagare) {
          this.lregistrosleght += 1;
          this.totalmonto += reg.mdatos.montooriginal;
        } else if (this.esContrato) {
          this.lregistrosleght += 1;
          this.totalmonto += reg.mdatos.montocontrato;
        } else {
          this.lregistrosleght += 1;
          this.totalmonto += reg.mdatos.montooriginalgarantia;
        }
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
