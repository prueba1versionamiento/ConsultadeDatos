import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-doc-tipotransaccioncampo',
  template: '',
  standalone: true,
  imports: [SharedModule]
})
export class DocTipoTransaccionCampoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public registroTran: any;

  public ltipodato: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TdocTipoCampoTransaccion', 'TIPOCAMPOTRANSACCION', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);

    this.ltipodato.push({ label: '...', value: null });
    this.ltipodato.push({ label: 'String', value: 'string' });
    this.ltipodato.push({ label: 'Number', value: 'number' });
    this.ltipodato.push({ label: 'Date', value: 'date' });
  }

  ngAfterViewInit() {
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

  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.ccampo', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.addSubquery('TdocTipoDocumentoCampo', 'nombre', 'ncampo', 'i.pk.cmodelo=t.cmodelo and i.pk.ctipodocumento=t.ctipodocumento and i.pk.ccampo=t.pk.ccampo');
    consulta.addSubquery('TdocTipoDocumentoCampo', 'alfccampo', 'alfccampo', 'i.pk.cmodelo=t.cmodelo and i.pk.ctipodocumento=t.ctipodocumento and i.pk.ccampo=t.pk.ccampo');
    consulta.addSubquery('TdocTipoDocumentoCampo', 'ctipodato', 'ctipodato', 'i.pk.cmodelo=t.cmodelo and i.pk.ctipodocumento=t.ctipodocumento and i.pk.ccampo=t.pk.ccampo');

    consulta.cantidad = 100;
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
    this.mfiltrosigual.pk_csecuenciaparam = this.registroTran.pk;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
  }

  /**
   * En este postquery se va agregado las consultas a los registros originales siempre y cuando no existan
   */
  public postQuery(resp: any) {
    for (const item of resp[this.alias]) {
      if (!this.existeRegistroOriginal(item)) {
        this.lregistrosOriginales.push(item);
        this.lregistros.push(item);
      }
    }
    this.consultarCamposParam();
  }

  existeRegistroOriginal(item) {
    let existe = false;
    for (const itemorg of this.lregistrosOriginales) {
      if (itemorg.pk.csecuenciaparam === item.pk.csecuenciaparam && itemorg.pk.ccampo === item.pk.ccampo) {
        existe = true;
        break;
      }
    }
    return existe;
  }

  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  public obtenerlCamposPorTipoDocumento() {
    const lcampos = [];
    if (this.estaVacio(this.registroTran)) {
      return lcampos;
    }

    for (const itemreg of this.lregistros) {
      if (this.registroTran.pk === itemreg.pk.csecuenciaparam && this.registroTran.cmodelo === itemreg.cmodelo && this.registroTran.ctipodocumento === itemreg.ctipodocumento) {
        lcampos.push(itemreg);
      }
    }
    return lcampos;
  }

  consultarCamposParam(): any {
    if (this.estaVacio(this.registroTran)) {
      this.mostrarMensajeError('TIPO DE DOCUMENTO REQUERIDO');
      return;
    }

    this.encerarConsultaCatalogos();

    const mfiltroParamCampo: any = { 'pk_cmodelo': this.registroTran.cmodelo, 'pk_ctipodocumento': this.registroTran.ctipodocumento };
    const consParamCampo = super.crearConsulta('TdocTipoDocumentoCampo', 'Y', 't.pk.ccampo', null, null, mfiltroParamCampo);
    consParamCampo.cantidad = 100;
    this.addConsultaCatalogos('TIPODOCCAMPOSPARAM', consParamCampo, null, null);

    const mfiltroCampoTran: any = { 'pk_cmodelo': this.registroTran.cmodelo, 'pk_ctipodocumento': this.registroTran.ctipodocumento };
    const consCampoTran = super.crearConsulta('TdocTipoCampoTransaccion', 'Y', 't.pk.ccampo', null, null, mfiltroParamCampo);
    consParamCampo.cantidad = 100;
    this.addConsultaCatalogos('TIPODOCCAMPOSPARAM', consParamCampo, null, null);

    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp) {
    let ltipodoccamposparam = [];
    if (resp.TIPODOCCAMPOSPARAM) {
      ltipodoccamposparam = resp.TIPODOCCAMPOSPARAM;
      for (const itemparam of ltipodoccamposparam) {
        let existe = false;
        for (const itemreg of this.lregistros) {
          if (itemparam.pk.cmodelo === itemreg.cmodelo && itemparam.pk.ctipodocumento === itemreg.ctipodocumento && itemparam.pk.ccampo === itemreg.pk.ccampo) {
            existe = true;
            break;
          }
        }

        if (existe) {
          continue;
        }

        this.crearNuevo();
        this.registro.pk.csecuenciaparam = this.registroTran.pk;
        this.registro.pk.ccampo = itemparam.pk.ccampo;
        this.registro.cmodelo = itemparam.pk.cmodelo;
        this.registro.ctipodocumento = itemparam.pk.ctipodocumento;
        this.registro.mdatos.ncampo = itemparam.nombre;
        this.registro.mdatos.alfccampo = itemparam.alfccampo;
        this.registro.mdatos.ctipodato = itemparam.ctipodato;
        this.actualizar();
      }
    }
  }
}
