import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { SolicitudComponent } from '@cima/modulos/cartera/consultas/consultaoperacion/submodulos/datosgenerales/componentes/_solicitud.component';
import { LovOperacionGarComponent } from '@cima/modulos/garantias/lov/operacion/componentes/lov.operacionGar.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-garantias-ope',
  templateUrl: '_garantiasOperacion.html',
  standalone: true,
  imports: [SharedModule, LovOperacionGarComponent],
})
export class GarantiasOperacionComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('sustituciongar', { static: false })
  private lovGarantias: LovOperacionGarComponent;

  @ViewChild('nuevagar', { static: false })
  private lovGarantiasNueva: LovOperacionGarComponent;

  @Input()
  operacion: SolicitudComponent;

  public lestadoregistro: any = [{ label: '...', value: null }];

  public ltipogarantias: any = [{ label: '...', value: null }];

  public registroSustitucion: any = { pk: {}, mdatos: {} };

  public mostrarDialogoNuevaGarantia = false;

  public permiteagregar = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcarOperacionGarantia', 'TCAROPERACIONGARANTIA', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
    this.llamarnuevo = false;
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.mostrarDialogoGenerico = false;
    this.mostrarDialogoNuevaGarantia = true;

    this.registro.mdatos.esnuevagarantia = true;
  }

  actualizar() {
    super.actualizar();

    this.crearnuevoRegistro();
    this.registro = Object.assign(this.registro, this.registroSustitucion);
    super.actualizar();
    this.registroSustitucion = { pk: {}, mdatos: {} };
  }

  actualizarNuevaGarantia() {
    super.actualizar();
    this.mostrarDialogoNuevaGarantia = false;
  }

  eliminar() {
  }

  cancelar() {
    super.cancelar();
    this.registroSustitucion = { pk: {}, mdatos: {} };
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  public cargarPaginaGarantias(reg: any) {
    if (this.estaVacio(reg.pk.coperaciongarantia)) {
      this.mostrarMensajeError('NO DE GARANTIA NO ENVIADO');
      return;
    }

    const queryParams = { coperacion: reg.pk.coperaciongarantia, cpersona: this.mcampos.cpersona, npersona: this.mcampos.npersona };
    this.appService.cargarPagina('9-10', queryParams);
  }

  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.orden, t.pk.coperaciongarantia', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.addSubquery('TgarTipoGarantia', 'nombre', 'ntipogar', 'i.pk = (select ctipogarantia from TgarOperacion g where g.pk = t.pk.coperaciongarantia)');
    consulta.addSubquery('TgarTipoBien', 'nombre', 'ntipobien', '(i.pk.ctipogarantia, i.pk.ctipobien) = (select ctipogarantia, ctipobien from TgarOperacion g where g.pk = t.pk.coperaciongarantia)');

    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  public postQuery(resp: any) {
    this.permiteagregar = false;

    super.postQueryEntityBean(resp);

    if (resp.cod == 'OK') {
      this.consultarCatalogosAdicionales();

      if (!this.estaVacio(this.operacion.registro.fapertura)) {
        let factual = String(this.fechaactualinteger);
        let factualnumber = Number(factual.substring(0, 6));

        let fapertura = String(this.operacion.registro.fapertura);
        let faperturanumber = Number(fapertura.substring(0, 6));

        if (factualnumber === faperturanumber) {
          this.permiteagregar = true;
        }
      }
    }
  }

  generarOrdenIngreso() {
    let i = 1;
    for (const item of this.lregistros) {
      if (!this.estaVacio(item.orden)) {
        continue;
      }
      this.selectRegistro(item);
      this.registro.orden = i;
      super.actualizar();
      i++;
    }
  }

  grabar(): void {
  }

  mostrarLovOperacion(): void {
    if (this.mcampos.cpersona === undefined) {
      this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
      return;
    }
    this.lovGarantias.mfiltrosesp.cestatus = 'in (\'VIG\')';
    this.lovGarantias.mfiltrosesp.coperacion = "in(select s.pk from TgarOperacionSaldo s where s.saldo>0)";
    this.lovGarantias.mfiltros.cpersona = this.mcampos.cpersona;
    this.lovGarantias.consultar();
    this.lovGarantias.showDialog();
  }

  esGarantiaPermitida(registroGar): boolean {
    let permitido = false;
    for (const gar of this.ltipogarantias) {
      if (registroGar.ctipogarantia === gar.pk.ctipogarantia) {
        permitido = true;
        break;
      }
    }
    return permitido;
  }

  fijarLovOperacionSelec(reg: any): void {
    if (!this.esGarantiaPermitida(reg.registro)) {
      this.mostrarMensajeError('GARANTÍA NO PERMITIDA PARA EL TIPO DE PRODUCTO DE LA SOLICITUD');
      return;
    }

    if (this.existeGarantiaIngresada(reg.registro.pk)) {
      return;
    };

    this.registro.cestadoregistrocdetalle = 'X';

    this.registroSustitucion = { pk: {}, mdatos: {} };
    this.registroSustitucion.cestadoregistroccatalogo = 9385;
    this.registroSustitucion.ccausaeliminaccatalogo = 9386;
    this.registroSustitucion.pk.coperacion = this.operacion.registro.pk;
    this.registroSustitucion.pk.coperaciongarantia = reg.registro.pk;
    this.registroSustitucion.mdatos.ntipogar = reg.registro.mdatos.ntipogarantia;
    this.registroSustitucion.mdatos.ntipobien = reg.registro.mdatos.ntipobien;
    this.registroSustitucion.mdatos.saldogarantia = reg.registro.mdatos.saldogarantia;
    this.registroSustitucion.cestadoregistrocdetalle = 'N';
    this.registroSustitucion.coperaciongarantiasustituida = this.registro.pk.coperaciongarantia;
    this.registroSustitucion.orden = this.lregistros.length + 1;

    if (this.estaVacio(this.registroSustitucion.mdatos.saldogarantia)) {
      this.mostrarMensajeError('SALDO DE GARANTÍA NO DEFINIDO');
      return;
    }
  }

  mostrarLovOperacionNuevaGar(): void {
    if (this.mcampos.cpersona === undefined) {
      this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
      return;
    }
    this.lovGarantiasNueva.mfiltrosesp.cestatus = 'in (\'VIG\')';
    this.lovGarantiasNueva.mfiltrosesp.coperacion = "in(select s.pk from TgarOperacionSaldo s where s.saldo>0)";
    this.lovGarantiasNueva.mfiltros.cpersona = this.mcampos.cpersona;
    this.lovGarantiasNueva.consultar();
    this.lovGarantiasNueva.showDialog();
  }

  fijarLovOperacionNuevaGarantia(reg: any): void {
    if (!this.esGarantiaPermitida(reg.registro)) {
      this.mostrarMensajeError('GARANTÍA NO PERMITIDA PARA EL TIPO DE PRODUCTO DE LA SOLICITUD');
      return;
    }

    if (this.existeGarantiaIngresada(reg.registro.pk)) {
      return;
    };

    this.registro.cestadoregistroccatalogo = 9385;
    this.registro.ccausaeliminaccatalogo = 9386;
    this.registro.pk.coperacion = this.operacion.registro.pk;
    this.registro.pk.coperaciongarantia = reg.registro.pk;
    this.registro.mdatos.ntipogar = reg.registro.mdatos.ntipogarantia;
    this.registro.mdatos.ntipobien = reg.registro.mdatos.ntipobien;
    this.registro.mdatos.saldogarantia = reg.registro.mdatos.saldogarantia;
    this.registro.cestadoregistrocdetalle = 'N';
    this.registro.orden = this.lregistros.length + 1;

    if (this.estaVacio(this.registro.mdatos.saldogarantia)) {
      this.mostrarMensajeError('SALDO DE GARANTÍA NO DEFINIDO');
      return;
    }
  }

  existeGarantiaIngresada(coperaciongarantia) {
    for (const item of this.lregistros) {
      if (item.pk.coperaciongarantia === coperaciongarantia) {
        this.mostrarMensajeError('GARANTÍA YA SELECCIONADA');
        return true;
      }
    }
    return false;
  }

  consultarCatalogosAdicionales(): void {
    this.encerarConsultaCatalogos();

    const mfiltrosFrec: any = {
      pk_cmodulo: this.operacion.registro.cmodulo,
      pk_cproducto: this.operacion.registro.cproducto,
      pk_ctipoproducto: this.operacion.registro.ctipoproducto,
      activo: true
    };
    const consultaTipoGar = super.crearConsulta('TcarProductoGarantias', 'Y', 't.pk.ctipogarantia', null, null, mfiltrosFrec);
    consultaTipoGar.addSubquery('TgarTipoGarantia', 'nombre', 'ntipogarantia', 'i.pk = t.pk.ctipogarantia');
    consultaTipoGar.cantidad = 100;
    this.addConsultaCatalogos('TIPOGARANTIAS', consultaTipoGar, null, null, 'pk.ctipogarantia', this.componentehijo, true, 'mdatos.ntipogarantia');

    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp) {
    if (!this.estaVacio(resp.TIPOGARANTIAS)) {
      this.ltipogarantias = resp.TIPOGARANTIAS;
    }
  }
}
