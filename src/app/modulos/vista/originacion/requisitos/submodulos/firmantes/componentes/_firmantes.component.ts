import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { environment } from 'src/environments/environment';
import { LovPersonasComponent } from '../../../../../../personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-firmantes',
  templateUrl: '_firmantes.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent]
})
export class FirmantesComponent extends BaseComponent implements OnInit, AfterViewInit {

  public ltipofirma: SelectItem[] = [{ label: '...', value: null }];
  public lrelacion: SelectItem[] = [{ label: '...', value: null }];

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  public numRegistros: number;
  private titularonatural = false;
  public cpersonareplegal: any;
  public validarform = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TvisSolicitudFirmantes', 'FIRMANTES', false, true);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
    this.llenarRelacion();
  }

  crearFirmaTitular(reg: any) {
    this.lregistros = [];
    if (reg.registro.tp !== 'N') {
      this.crearFirmanteRepresentanteLegal(reg.registro.cpersona);
    } else {
      this.crearNuevo();
      this.registro.ctipofirma = 'F';
      this.registro.cpersona = reg.registro.cpersona;
      this.registro.mdatos.npersona = reg.registro.nombre;
      this.actualizar();

    }
  }

  ngAfterViewInit() {
    // this.consultarCatalogos();
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.ordenpresentacion = 1;
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const reg = this.lregistros[i];
        this.registro.ordenpresentacion = reg.ordenpresentacion + 1;
      }
    }
    console.log(this.lregistros);
    this.registro.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
  }

  actualizar() {
    this.validarform = true;
    this.fijarTipoFirma();
    super.actualizar();
  }

  eliminar() {
    super.eliminar();
  }

  cancelar() {
    this.validarform = false;
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    this.registro.actualizar = true;
    super.selectRegistro(registro);

  }

  // Inicia CONSULTA *********************

  consultar() {
    // La consulta se hace desde el componente padre.
  }

  public crearDtoConsulta(): Consulta {
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.ordenpresentacion', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona = t.cpersona and i.pk.ccompania = t.ccompania');
    consulta.addSubquery('TvisTipoFirma', 'nombre', 'ntipofirma', 'i.pk = t.ctipofirma');
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona = t.cpersona and i.pk.ccompania = t.ccompania');
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta(csolicitud: any) {
    this.mfiltros.pk_csolicitud = csolicitud;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.cpersonareplegal = resp.TVISSOLICITUD.mdatos.creplegal;
    if (resp.TVISSOLICITUD.mdatos.ntipodepersona === 'N') {
      this.titularonatural = true;
    } else {
      this.titularonatural = false;
    }
    super.postQueryEntityBean(resp);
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

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
    if (resp.cod == 'OK') {
      this.lmantenimiento = [];
    }
  }

  /**Muestra lov de personas */
  public mostrarLovFirmante(): void {
    this.lovPersonas.mfiltros.tipodepersona = 'N';
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  public fijarLovFirmanteSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cpersona = reg.registro.cpersona;
      this.registro.mdatos.npersona = reg.registro.nombre;
    }
  }

  fijarTipoFirma(): void {
    if (this.registro === undefined || this.registro.ctipofirma === undefined) {
      return;
    }
    for (const i in this.ltipofirma) {
      if (this.ltipofirma.hasOwnProperty(i)) {
        const reg: SelectItem = this.ltipofirma[i];
        if (reg.value === this.registro.ctipofirma) {
          this.registro.mdatos.ntipofirma = reg.label;
        }
      }
    }
  }

  llenarRelacion() {
    this.lrelacion = [];
    this.lrelacion.push({ label: '...', value: null });
    this.lrelacion.push({ label: 'Y', value: 'Y' });
    this.lrelacion.push({ label: 'O', value: 'O' });
  }

  public validarFirmates(cpersona: number, ctipoinstruccion: number): boolean {
    if (this.titularonatural) {
      return this.validarFirmanteNatural(cpersona, ctipoinstruccion);
    } else {
      return this.validarFirmanteJuridico(ctipoinstruccion);
    }
  }

  private validarFirmanteNatural(cpersona: number, ctipoinstruccion: number): boolean {
    // 1.- si ctipoinstruccion === 1 solo tiene estar como firmante el titular de la cuenta el SOLO cpersona tiene que estar como firmante  (1 solo registro en lregistros)
    // 2.- si (ctipoinstruccion === 2 || ctipoinstruccion === 3 ) validar este el cpersona como firmante y al menos lregistros tenga 2 elementos
    this.numRegistros = 0;
    if (ctipoinstruccion === 1) {
      let titularFirmante = this.validarTitularFirmante(cpersona);

      if (this.lregistros.length === 1 && titularFirmante) {
        return true;
      }
      super.mostrarMensajeError('SI LA CONDICIÓN DE FIRMA INDIVIDUAL ÚNICAMENTE EL TITULAR DE CUENTA PUEDE SER FIRMANTE');
      return false;
    }

    if (ctipoinstruccion === 2 || ctipoinstruccion === 3) {
      // aqui la validacion si (ctipoinstruccion === 2 || ctipoinstruccion === 3 ) validar este el cpersona como firmante y al menos lregistros tenga 2 elementos

      let titularFirmante = this.validarTitularFirmante(cpersona);

      if (this.lregistros.length >= 2 && titularFirmante) {
        // Valida si hay firmantes repetidos
        let firmasfirmante = this.validarFirmasConjuntas();
        if (firmasfirmante) {
          super.mostrarMensajeError('EXISTEN FIRMANTES REPETIDOS');
          return false;
        }


        return true;
      }
      super.mostrarMensajeError('SI LA CONDICIÓN DE FIRMA CONJUNTA O INDISTINTA EL TITULAR DE CUENTA Y UN ALTERNO PUEDE SER FIRMANTE');
      return false;
    }
    return true;
  }

  private validarFirmanteJuridico(ctipoinstruccion: number): boolean {
    this.numRegistros = 0;
    if (this.estaVacio(this.cpersonareplegal)) {
      super.mostrarMensajeError('EL REPRESENTANTE LEGAL DE LA EMPRESA TIENE QUE SER FIRMANTE');
      return false;
    }
    if (ctipoinstruccion === 1) {
      let titularFirmante = this.validarTitularFirmante(this.cpersonareplegal);

      if (this.lregistros.length === 1 && titularFirmante) {
        return true;
      }
      super.mostrarMensajeError('SI LA CONDICIÓN DE FIRMA INDIVIDUAL ÚNICAMENTE EL REPRESENTANTE LEGAL DE LA EMPRESA PUEDE SER FIRMANTE');
      return false;
    }


    // 2 firmas conjuntas
    if (ctipoinstruccion === 2 || ctipoinstruccion === 3) {
      // aqui la validacion si (ctipoinstruccion === 2 || ctipoinstruccion === 3 ) validar este el cpersona como firmante y al menos lregistros tenga 2 elementos
      let titularFirmante = this.validarTitularFirmante(this.cpersonareplegal);

      if (this.lregistros.length >= 2 && titularFirmante) {
        // Valida si hay firmantes repetidos
        let firmasfirmante = this.validarFirmasConjuntas();
        if (firmasfirmante) {
          super.mostrarMensajeError('EXISTEN FIRMANTES REPETIDOS');
          return false;
        }

        return true;
      }
      super.mostrarMensajeError('SI LA CONDICIÓN DE FIRMA CONJUNTA O INDISTINTA EL REPRESENTANTE LEGAL DE LA EMPRESA Y UN ALETERNO PUEDE SER FIRMANTE');
      return false;
    }
    return true;
  }

  validarTitularFirmante(cpersona: number) {
    let titularFirmante = false;
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const reg = this.lregistros[i];
        if (cpersona === reg.cpersona) {
          titularFirmante = true;
        }
      }
    }
    return titularFirmante;
  }

  // Recorre la lista de registros y compara el cpersona con los demas registros
  validarFirmasConjuntas(): boolean {
    let contartitular = false;
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const reg = this.lregistros[i];
        let firmantesduplicados = this.validaFirmasDuplicados(reg.cpersona)
        if (firmantesduplicados > 1) {
          contartitular = true;
          break;
        }
      }
    }
    return contartitular;
  }
  // Verifica si hay firmantes repetidos en la lista de registros dado el codigo de persona
  validaFirmasDuplicados(cpersona: number) {
    let contartitular = 0;
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const reg = this.lregistros[i];
        if (cpersona === reg.cpersona) {
          contartitular += 1;
        }
      }
    }
    return contartitular;
  }

  public crearFirmanteRepresentanteLegal(cpersonaempresa: number) {
    super.limpiarMensajes();
    this.registro.cpersona = null;
    const rqConsulta: any = new Object();
    rqConsulta.grabarlog = '0';
    rqConsulta.CODIGOCONSULTA = 'REPRESENTANTELEGAL';
    rqConsulta.cpersonaempresa = cpersonaempresa;

    this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe(
        resp => {
          this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
          if (resp.cod !== 'OK') {
            return;
          }
          // manejar respuesta.
          if (!this.estaVacio(resp.cpersonareplegal)) {
            this.crearNuevo();
            this.registro.ctipofirma = 'F';
            this.registro.cpersona = resp.cpersonareplegal;
            this.registro.mdatos.npersona = resp.nombrereplegal;
            this.cpersonareplegal = resp.cpersonareplegal;
            this.actualizar();
          }
        },
        error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        });
  }


}
