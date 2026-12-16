import { Component, OnInit, AfterViewInit, Input, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AccionesEditarComponent } from '@cima/util/shared/componentes/accionesEditar.componente';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { DatosComponent } from './_datos.component';
import { SolicitudComponent } from './_solicitud.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';


@Component({
  selector: 'app-datos-generales',
  templateUrl: '_datosGenerales.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent],
})
export class DatosGeneralesComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild(AccionesEditarComponent, { static: true })
  public accionesEditar: AccionesEditarComponent;

  @ViewChild(LovPersonasComponent, { static: false })
  public lovPersonaApoderado: LovPersonasComponent;

  @Input()
  solicitud: SolicitudComponent;

  @Input()
  datos: DatosComponent;

  public ltranspSostenible: any[] = [];
  public leficienciaEnergetica: any[] = [];
  public leconomiaCircular: any[] = [];
  public ltranspSosteniblePadre: any;

  bloquearEdicion: boolean = false;
  bloquearformulario: boolean = false;
  editarseguimiento: boolean = false;
  public digitalizarDocumentos: boolean = false;
  tieneApoderado: boolean = false;
  cpersonaapoderadoAnterior: any;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'INFORMACIONGENERAL', true);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
  }

  ngAfterViewInit() {
    this.validarSiBloqueaEdicion();
    this.habilitarSeguimiento();
    this.habilitarcamposeguimiento();
    this.digitalizarDocumentos = environment.TCAR_DIG_DOCUMENTO;
  }

  crearNuevo() {
    // No existe para el padre
  }

  actualizar() {
    // No existe para el padre
    //Se actualiza y se ve si tiene cambios
    this.grabarSimulacion();

  }

  eliminar() {
    // No existe para el padre
  }

  cancelar() {
    // No existe para el padre
  }

  public selectRegistro(registro: any) {
    // No existe para el padre
  }

  consultar() {
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    this.mcampos.ccattsostenible = resp.CCATTRANSSOTENIBLE?.nombre || '';
    this.mcampos.pkesostenible = resp.CCATTRANSSOTENIBLE?.pk || '';
    this.mcampos.ccateenergetica = resp.CCATEENERGETICA?.nombre || '';
    this.mcampos.pkeenergetica = resp.CCATEENERGETICA?.pk || '';
    this.mcampos.ccatecircular = resp.CCATECIRCULAR?.nombre || '';
    this.mcampos.pkecircular = resp.CCATECIRCULAR?.pk || '';
    this.obtenerCatalogoPrincipal();
    this.fijarApoderado();
  }

  postQueryCatalogos(resp: any) {
    if (resp.CDETTRANSSOTENIBLE && resp.CDETEENERGETICA && resp.CDETECIRCULAR) {
      this.ltranspSostenible = resp.CDETTRANSSOTENIBLE;
      this.leficienciaEnergetica = resp.CDETEENERGETICA;
      this.leconomiaCircular = resp.CDETECIRCULAR;
    }
  }

  grabar(): void {
    // No existe para el padre
  }

  mostrarLovActEconomica(): void {
    this.datos.lovActEconomica.mfiltros.pk_cmodulo = this.solicitud.registro.cmodulo;
    this.datos.lovActEconomica.mfiltros.pk_cproducto = this.solicitud.registro.cproducto;
    this.datos.lovActEconomica.mfiltros.pk_ctipoproducto = this.solicitud.registro.ctipoproducto;

    this.datos.lovActEconomica.consultar();
    this.datos.lovActEconomica.showDialog();
  }

  public cargarPersona(reg: any) {
    if (this.estaVacio(reg.mdatos.tipodepersona)) {
      this.mostrarMensajeError('TIPO DE PERSONA NO ENVIADO');
      return;
    }

    const queryParams = { cpersona: reg.cpersona, npersona: reg.mdatos.npersona };

    if (reg.mdatos.tipodepersona === 'N') {
      this.appService.cargarPagina('3-1', queryParams);
    } else {
      this.appService.cargarPagina('3-2', queryParams);
    }
  }

  //Logica oara calcular la simulacion de credito
  grabarSimulacion(): void {
    if ((this.tran === 452 || this.tran === 453) && this.mod === 7) {
      //Se valida si cambio el monto original para recalcular el monto de cuenta de acumulacion
      if (this.estaVacio(this.solicitud.montoOrginalAux) || this.estaVacio(this.solicitud.numeroCuotasAux)) {
        return;
      }

      if (this.solicitud.montoOrginalAux != this.solicitud.registro.montooriginal || this.solicitud.numeroCuotasAux != this.solicitud.registro.numerocuotas) {
        this.rqMantenimiento.generarreporte = false;
        this.ejecutaSimulacion();
      }
    }
  }

  ejecutaSimulacion(): void {
    this.lmantenimiento = []; // Encerar Mantenimient

    this.rqMantenimiento.CODMODULOORIGEN = this.mod;
    this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
    this.rqMantenimiento.cmodulo = 7;
    this.rqMantenimiento.ctransaccion = 104;
    this.rqMantenimiento.essimulacion = true;
    this.rqMantenimiento.cpersona = this.solicitud.registro.cpersona;

    if (!this.solicitud.validarCondiciones()) {
      return;
    }

    this.solicitud.registro.monto = this.solicitud.registro.montooriginal;

    this.solicitud.selectRegistro(
      this.solicitud.registro
    );

    this.solicitud.actualizar();

    super.addMantenimientoPorAlias(
      this.solicitud.alias,
      this.solicitud.getMantenimiento(1)
    );

    super.grabar({ baseurl: environment.ZIMA_TRAMITES_API });
  }

  public postCommit(resp: any) {
    this.solicitud.postCommit(resp, null);
  }

  validarSiBloqueaEdicion(): void {
    if ((this.tran === 452 || this.tran === 453) && this.mod === 7) {
      this.bloquearEdicion = true;
    }
  }

  //Para inhabilitar formulario completo excepto ¿Requiere seguimiento?
  habilitarSeguimiento() {
    if ((this.tran === 457 || this.tran === 122) && this.mod === 7) {
      this.bloquearformulario = true;
    }
  }

  //para habilitar checkbox ¿Requiere seguimiento?
  habilitarcamposeguimiento() {
    if ((this.tran === 457 || this.tran === 122 || this.tran === 452) && this.mod === 7) {
      this.editarseguimiento = true;
    }
  }

  get actividadesAgrupadas() {
    const truncar = (texto: string) =>
      texto?.length > 150 ? texto.substring(0, 150) + '...' : texto;

    const grupos = [];

    if (this.ltranspSostenible && this.ltranspSostenible.length > 0) {
      grupos.push({
        label: 'Transporte Sostenible',
        items: this.ltranspSostenible.map(item => ({
          label: truncar(item.label || item.nombre),
          value: item.value || item.pk?.cdetalle,
          pk: item.pk?.ccatalogo
        }))
      });
    }

    if (this.leficienciaEnergetica && this.leficienciaEnergetica.length > 0) {
      grupos.push({
        label: 'Eficiencia Energética',
        items: this.leficienciaEnergetica.map(item => ({
          label: truncar(item.label || item.nombre),
          value: item.value || item.pk?.cdetalle,
          pk: item.pk?.ccatalogo
        }))
      });
    }

    if (this.leconomiaCircular && this.leconomiaCircular.length > 0) {
      grupos.push({
        label: 'Economía Circular',
        items: this.leconomiaCircular.map(item => ({
          label: truncar(item.label || item.nombre),
          value: item.value || item.pk?.cdetalle,
          pk: item.pk?.ccatalogo
        }))
      });
    }

    return grupos;
  }

  cambiarActividadesaFinanciar(event: any) {
    const valorSeleccionado = event.value;

    let itemSeleccionado = null;
    let pkCatalogo = null;

    itemSeleccionado = this.ltranspSostenible.find(item =>
      (item.value || item.pk?.cdetalle) === valorSeleccionado
    );
    if (itemSeleccionado) {
      pkCatalogo = itemSeleccionado.pk?.ccatalogo;
    }

    if (!itemSeleccionado) {
      itemSeleccionado = this.leficienciaEnergetica.find(item =>
        (item.value || item.pk?.cdetalle) === valorSeleccionado
      );
      if (itemSeleccionado) {
        pkCatalogo = itemSeleccionado.pk?.ccatalogo;
      }
    }

    if (!itemSeleccionado) {
      itemSeleccionado = this.leconomiaCircular.find(item =>
        (item.value || item.pk?.cdetalle) === valorSeleccionado
      );
      if (itemSeleccionado) {
        pkCatalogo = itemSeleccionado.pk?.ccatalogo;
      }
    }

    if (itemSeleccionado && pkCatalogo) {
      let nombreCatalogo = '';

      if (pkCatalogo === this.mcampos.pkesostenible) {
        nombreCatalogo = this.mcampos.ccattsostenible;
      } else if (pkCatalogo === this.mcampos.pkeenergetica) {
        nombreCatalogo = this.mcampos.ccateenergetica;
      } else if (pkCatalogo === this.mcampos.pkecircular) {
        nombreCatalogo = this.mcampos.ccatecircular;
      }

      this.mcampos.ncatalogo = nombreCatalogo;
      this.datos.registro.ccatalogoekocredito = pkCatalogo;
    }
  }

  obtenerCatalogoPrincipal() {
    const catalogo = this.datos?.registro?.ccatalogoekocredito;
    if (this.estaVacio(catalogo)) return;

    const catalogosMap = {
      [this.mcampos.pkesostenible]: this.mcampos.ccattsostenible,
      [this.mcampos.pkeenergetica]: this.mcampos.ccateenergetica,
      [this.mcampos.pkecircular]: this.mcampos.ccatecircular
    };

    this.mcampos.ncatalogo = catalogosMap[catalogo] ?? null;
  }

  mostrarLovPersonas(): void {
    ///logica de los apoderados
    this.lovPersonaApoderado.mcampos.cpersona = this.solicitud.registro.cpersona
    this.lovPersonaApoderado.editarFormulario = false;
    this.lovPersonaApoderado.showDialog();
    this.lovPersonaApoderado.consultaApoderados();
  }

  fijarLovPersonasSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.npersona = reg.registro.nombre;
      this.datos.registro.cpersonaapoderado = reg.registro.cpersona;
    }
  }

  fijarApoderado() {
    if (this.estaVacio(this.datos.datoscpersonaapoderado)) {
      if (!this.estaVacio(this.solicitud.napoderado) && !this.estaVacio(this.solicitud.capoderado)) {
        this.mcampos.npersona = this.solicitud.napoderado;
        this.datos.registro.cpersonaapoderado = this.solicitud.capoderado;
        this.tieneApoderado = true;
      }
    } else {
      this.mcampos.npersona = this.datos.datosnomapoderado;
      this.datos.registro.cpersonaapoderado = this.datos.datoscpersonaapoderado;
      this.tieneApoderado = true;
    }
  }

  limpiarApoderado(event: any) {
    this.tieneApoderado = event.checked;
    if (!this.tieneApoderado) {
      this.mcampos.npersona = null;
      this.datos.registro.cpersonaapoderado = null;
    }
  }

}
