import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { SelectItem } from 'primeng/api';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-solicitud',
  templateUrl: '_solicitud.html',
  standalone: true,
  imports: [SharedModule]
})
export class SolicitudComponent extends BaseComponent implements OnInit, AfterViewInit {

  public lmonedas: SelectItem[] = [{ label: '...', value: null }];
  public ltipoproductototal: any = []; // Contien todos los tipos de productos de todos los modulos para evitar varias consultas a la base.
  public lproducto: SelectItem[] = [{ label: '...', value: null }];
  public ltipoproducto: SelectItem[] = [{ label: '...', value: null }];
  public lsucursales: SelectItem[] = [{ label: '...', value: null }];
  public lagenciastotal = [];
  public lagencias: SelectItem[] = [{ label: '...', value: null }];
  public ltipocondiciongiro: SelectItem[] = [{ label: '...', value: null }];

  @Input()
  condicionGiro: BaseComponent;

  public desabilita = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TvisSolicitud', 'TVISSOLICITUD', true);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
  }

  ngAfterViewInit() {
  }
  crearNuevo() {
    super.crearNuevo();
    this.registro.pk = 0;
    this.registro.cmoneda = 'USD';
    this.registro.retieneestadocuenta = false;
    this.registro.manejalibreta = true;
    this.registro.manejahuella = false;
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
    // La consulta se hace desde el componente padre.
  }

  public crearDtoConsulta(): Consulta {
    const consulta = super.crearConsulta(this.entityBean, 'N', '', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona = t.cpersona and i.pk.ccompania = t.ccompania');
    consulta.cantidad = 100;
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta(csolicitud: any) {
    this.mfiltros.pk = csolicitud;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    if (this.registro !== undefined && this.registro.cpersona !== undefined) {
      this.mcampos.cpersona = this.registro.cpersona;
      this.mcampos.nombre = this.registro.mdatos.npersona;
      this.filtrarTipoProducto(this.registro.cproducto);
      this.fijarListaAgencias(this.registro.csucursal);
    }
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    if (this.registro.esnuevo) {
      this.registro.cpersona = this.mcampos.cpersona;
    }
    this.actualizar();
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }

  manejaRetieneEstadoCuenta(event: any) {
    if (!event.value) {
      this.registro.cagenciaretencion = null;
      this.registro.csucursalretencion = null;
    }
  }


  // Filtra tipos de productos asociados a un producto.
  public filtrarTipoProducto(cproducto: any) {
    if (cproducto === undefined) {
      return;
    }
    const ltipoproductoaux = [];
    this.ltipoproducto = [];
    for (const i in this.ltipoproductototal) {
      if (this.ltipoproductototal.hasOwnProperty(i)) {
        const registro: any = this.ltipoproductototal[i];
        if (registro.pk.cproducto === cproducto) {
          ltipoproductoaux.push(registro);
        }
      }
    }
    this.llenaListaCatalogo(this.ltipoproducto, ltipoproductoaux, 'pk.ctipoproducto');
    if (ltipoproductoaux.length > 0) {
      this.mfiltros.pk_ctipoproducto = ltipoproductoaux[0].pk.ctipoproducto;
    }
  }

  /**
 * Consuta informacion del producto de vista.
 */
  cambiarTipoProducto(ctipoproducto: any): any {
    this.limpiarMensajes();
    this.lconsulta = [];
    this.mfiltros.pk_cmodulo = 5;
    this.mfiltros.pk_cproducto = this.registro.cproducto;
    this.mfiltros.pk_ctipoproducto = ctipoproducto;
    this.rqConsulta.CODIGOCONSULTA = 'TIPOPRODUCTOVISTA';
    this.rqConsulta.cmoneda = this.registro.cmoneda;
    this.rqConsulta.cpersona = this.registro.cpersona;
    const consultaTipoProd = super.crearConsulta('TgenTipoProducto', 'Y', 't.nombre', this.mfiltros, {});
    consultaTipoProd.cantidad = 500;
    this.addConsultaPorAlias('TIPOPRODUCTO', consultaTipoProd);

    this.appService.dtoServicios.ejecutarConsultaRest(this.getRequestConsulta('C'), { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe(
        resp => {
          this.manejaRespuestaDatosProductoVista(resp);
        },
        error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        });
  }

  /**Manejo respuesta de ejecucion de login. */
  private manejaRespuestaDatosProductoVista(resp: any) {
    const msgs = [];
    if (resp.cod === 'OK' && resp.TIPOPRODUCTO !== undefined) {
      const tp = resp.TIPOPRODUCTO[0];
      this.registro.tipooperacion = tp.mdatos.tipooperacion;
      this.registro.montodepositoinicial = tp.mdatos.montodepositoinicial;
    }
  }

  public cambiarSucursal(event: any) {
    this.fijarListaAgencias(Number(event.value));
  }

  fijarListaAgencias(csucursal: any) {
    if (csucursal === undefined) {
      return;
    }
    this.lagencias = [];
    this.lagencias.push({ label: '...', value: null });
    for (const i in this.lagenciastotal) {
      if (this.lagenciastotal.hasOwnProperty(i)) {
        const reg: any = this.lagenciastotal[i];
        if (reg !== undefined && reg.pk.csucursal === Number(csucursal)) {
          this.lagencias.push({ label: reg.nombre, value: reg.pk.cagencia });
        }
      }
    }
  }

}
