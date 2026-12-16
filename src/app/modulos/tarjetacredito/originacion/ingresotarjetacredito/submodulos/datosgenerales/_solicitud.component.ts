import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-solicitud-tcr',
  template: '<app-lov-personas (eventoCliente)="fijarLovPersonaSelec($event)"></app-lov-personas>',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent]
})
export class SolicitudComponent extends BaseComponent implements OnInit, AfterViewInit {

  public ltipoproductototal: any = []; // Contien todos los tipos de productos de todos los modulos para evitar varias consultas a la base.
  public lproducto: SelectItem[] = [{ label: '...', value: null }];

  public ltipoproducto: SelectItem[] = [{ label: '...', value: null }];
  public ltcrtipoproducto: SelectItem[] = [{ label: '...', value: null }];
  public lformapago: SelectItem[] = [{ label: '...', value: null }];
  public ltipopago: SelectItem[] = [{ label: '...', value: null }];
  public lestadocuenta: SelectItem[] = [{ label: '...', value: null }];
  public lentregatarjeta: SelectItem[] = [{ label: '...', value: null }];

  public capturacupo: number;

  @ViewChild(LovPersonasComponent, { static: false })
  public lovPersonas: LovPersonasComponent;

  public productosaux: any[] = [];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TtcrSolicitud', 'TTCRSOLICITUD', true, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.cmoneda = 'USD';
  }

  actualizar() {
    super.actualizar();
  }

  eliminar() {
    super.eliminar();
  }

  cancelar() {
    super.cancelar();
    this.ltipoproducto = [];
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************

  consultar() {
    // La consulta se hace desde el componente padre.
  }

  public crearDtoConsulta(): Consulta {
    const consulta = super.crearConsulta(this.entityBean, 'N', '', this.mfiltros, this.mfiltrosesp);
    consulta.cantidad = 10;
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona=t.cpersona')
    consulta.addSubquery('TperPersonaDetalle', 'tipodepersona', 'ntipopersona', 'i.pk.cpersona = t.cpersona ');
    consulta.addSubquery('TperPersonaDetalle', 'identificacion', 'identificacion', 'i.pk.cpersona=t.cpersona')
    consulta.addSubquery('TperNatural', 'estadocivilcdetalle', 'estadocivil', 'i.pk.cpersona=t.cpersona')
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersonacodeudor', 'i.pk.cpersona=t.cpersonacodeudor')
    consulta.addSubquery('TperVinculacionFamiliar', 'pk.cpersonavinculada', 'conyugue', 'i.pk.cpersona=t.cpersona and i.ctipovinculacion = 5')
    consulta.addSubquery('TperVinculacionFamiliar', 'pk.cpersonavinculada', 'unionlibre', 'i.pk.cpersona=t.cpersona and i.ctipovinculacion = 22')
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'nconyugue', 'i.pk.cpersona in (select k.pk.cpersonavinculada from TperVinculacionFamiliar k where k.pk.cpersona = t.cpersona and k.ctipovinculacion = 5)')
    consulta.addSubquery('TperNatural', 'separacionbienes', 'sepbienesconyugue', 'i.pk.cpersona in (select k.pk.cpersona from TperVinculacionFamiliar k where k.pk.cpersona = t.cpersona and k.ctipovinculacion = 5)')
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'nunionlibre', 'i.pk.cpersona in (select k.pk.cpersonavinculada from TperVinculacionFamiliar k where k.pk.cpersona = t.cpersona and k.ctipovinculacion = 22)')
    consulta.addSubquery('TperNatural', 'separacionbienes', 'sepbienesunionlibre', 'i.pk.cpersona in (select k.pk.cpersona from TperVinculacionFamiliar k where k.pk.cpersona = t.cpersona and k.ctipovinculacion = 22)')
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  habilitarEdicion() {
    if (!this.validaFiltrosRequeridos()) {
      return false;
    }
    return super.habilitarEdicion();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);

    if (this.registro.cuposugerido !== null && this.registro.cuposugerido !== undefined) {
      this.capturacupo = this.registro.cuposugerido;
      if (this.capturacupo) {
        this.seleccionaTarjetaDefault();
      }

    }


    if (!this.estaVacio(this.registro.mdatos.estadocivil)) {

      if (!this.estaVacio(this.registro.cpersonacodeudor)) return;

      this.registro.cpersonacodeudor =
        (this.registro.mdatos.estadocivil == 'C')
          ? this.registro.mdatos.conyugue
          : (this.registro.mdatos.estadocivil == 'U')
            ? ((this.registro.mdatos.unionlibre === null || this.registro.mdatos.unionlibre === undefined) ? this.registro.mdatos.conyugue : this.registro.mdatos.unionlibre)
            : null;

      if (!this.estaVacio(this.registro.mdatos.npersonacodeudor)) return;

      this.registro.mdatos.npersonacodeudor =
        (this.registro.mdatos.estadocivil == 'C')
          ? this.registro.mdatos.nconyugue
          : (this.registro.mdatos.estadocivil == 'U')
            ? ((this.registro.mdatos.nunionlibre === null || this.registro.mdatos.nunionlibre === undefined) ? this.registro.mdatos.nconyugue : this.registro.mdatos.nunionlibre)
            : null;
    }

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

  consultarCatalogos(): any {
    this.limpiarMensajes();
    this.lconsulta = [];
    this.llenarConsultaCatalogos();

    this.appService.dtoServicios.ejecutarConsultaRest(this.getRequestConsulta('C'), { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe(
        resp => {
          this.manejaRespuestaCatalogos(resp);
        },
        error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        });
  }

  llenarConsultaCatalogos(): void {
    const mfiltrosProd: any = { pk_cmodulo: 37, activo: true };
    const consultaProd = super.crearConsulta('TgenProducto', 'Y', 't.nombre', mfiltrosProd, null);
    consultaProd.cantidad = 50;
    this.addConsultaPorAlias('PRODUCTO', consultaProd);

    const mfiltrosTipoProd: any = { pk_cmodulo: 37, activo: true };
    const consultaTipoProd = super.crearConsulta('TgenTipoProducto', 'Y', 't.pk.ctipoproducto', mfiltrosTipoProd, {});
    consultaTipoProd.cantidad = 100;
    this.addConsultaPorAlias('TIPOPRODUCTO', consultaTipoProd);

    const consultaBaseCal = super.crearConsulta('TtcrProducto', 'Y', 't.pk.cproducto', {}, {});
    consultaBaseCal.cantidad = 50;
    this.addConsultaPorAlias('TTCRPRODUCTO', consultaBaseCal);

    const consultaformapago = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, { pk_ccatalogo: 9411, activo: true });
    consultaformapago.cantidad = 20;
    this.addConsultaPorAlias('FORMAPAGO', consultaformapago);

    const consultatipopago = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, { pk_ccatalogo: 9412, activo: true });
    consultatipopago.cantidad = 20;
    this.addConsultaPorAlias('TIPOPAGO', consultatipopago);

    const consultaestcuenta = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, { pk_ccatalogo: 9413, pk_cdetalle: 'C', activo: true });
    consultaestcuenta.cantidad = 20;
    this.addConsultaPorAlias('ESTADOCUENTA', consultaestcuenta);

    const consultaenttarjeta = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, { pk_ccatalogo: 9414, activo: true });
    consultaenttarjeta.cantidad = 20;
    this.addConsultaPorAlias('ENTREGATARJETA', consultaenttarjeta);

  }

  /**Manejo respuesta de consulta de catalogos. */
  private manejaRespuestaCatalogos(resp: any) {
    const msgs = [];
    if (resp.cod === 'OK') {
      this.llenaListaCatalogo(this.lproducto, resp.PRODUCTO, 'pk.cproducto');
      this.llenaListaCatalogo(this.ltipoproducto, resp.TIPOPRODUCTO, 'pk.ctipoproducto');
      this.llenaListaCatalogo(this.lformapago, resp.FORMAPAGO, 'pk.cdetalle');
      this.llenaListaCatalogo(this.ltipopago, resp.TIPOPAGO, 'pk.cdetalle');
      this.llenaListaCatalogo(this.lestadocuenta, resp.ESTADOCUENTA, 'pk.cdetalle');
      this.llenaListaCatalogo(this.lentregatarjeta, resp.ENTREGATARJETA, 'pk.cdetalle');

      if ('TTCRPRODUCTO' in resp) {
        this.productosaux = resp.TTCRPRODUCTO;
      }
    }
    this.lconsulta = [];
  }

  cambiarTipoProducto(ctipoproducto: any) {
    let ttp: any;
    for (const i in this.ltipoproductototal) {
      if (this.ltipoproductototal.hasOwnProperty(i)) {
        const reg: any = this.ltipoproductototal[i];
        if (reg.pk.cproducto === this.registro.cproducto && reg.pk.ctipoproducto === ctipoproducto.value) {
          ttp = reg;
          break;
        }
      }
    }
    this.manejaProductoTarjetaCredito(ttp);
  }

  private manejaProductoTarjetaCredito(ttcrproducto: any) {
    if (ttcrproducto === undefined) {
      this.registro.ctipoproducto = null;
    }
  }

  /**Muestra lov de personas */
  public mostrarLovPersona(): void {
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  public fijarLovPersonaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cpersonacodeudor = reg.registro.cpersona;
      this.mcampos.npersonacodeudor = reg.registro.nombre;
    }
  }

  disabledPorMonto(): void {

    for (let productottc of this.productosaux) {
      if (this.capturacupo >= productottc.montominimo && this.capturacupo <= productottc.montomaximo)
        this.ltipoproducto = this.ltipoproducto.filter(p => p.value <= productottc.pk.ctipoproducto);
    }

  }

  seleccionaTarjetaDefault() {

    for (let productottc of this.productosaux) {
      if (this.capturacupo >= productottc.montominimo && this.capturacupo <= productottc.montomaximo) {
        this.registro.ctipoproducto = this.ltipoproducto.find(p => p.value == productottc.pk.ctipoproducto).value;
        break;
      }
    }

  }



}
