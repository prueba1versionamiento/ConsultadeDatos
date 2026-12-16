import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { MessageService } from 'primeng/api';
import { LovProvinciasComponent } from '../../../../../../../modulos/generales/lov/provincias/componentes/lov.provincias.component';
import { LovCiudadesComponent } from '../../../../../../../modulos/generales/lov/ciudades/componentes/lov.ciudades.component';
import { LovCantonesComponent } from '../../../../../../../modulos/generales/lov/cantones/componentes/lov.cantones.component';
import { LovParroquiasComponent } from '../../../../../../../modulos/generales/lov/parroquias/componentes/lov.parroquias.component';
import { v4 as uuidv4 } from 'uuid';
import { Message } from '@cima/libreria/Message';
import { SharedModule } from '@cima/util/shared/shared.module';
import { LovPaisesComponent } from '../../../../../../generales/lov/paises/componentes/lov.paises.component';

@Component({
  selector: 'app-edificiosterrenos',
  templateUrl: '_edificiosterrenos.html',
  providers: [MessageService],
  standalone: true,
  imports: [SharedModule, LovProvinciasComponent, LovCantonesComponent, LovCiudadesComponent, LovParroquiasComponent, LovPaisesComponent],
})
export class EdificiosTerrenosComponent extends BaseComponent implements OnInit, AfterViewInit {

  public ltipobien: SelectItem[] = [{ label: '...', value: null }];

  public espaisexterior = false;

  @ViewChild(LovPaisesComponent, { static: false })
  lovPaisesComponent: LovPaisesComponent;

  @ViewChild(LovProvinciasComponent, { static: false })
  private lovProvincias: LovProvinciasComponent;

  @ViewChild(LovCiudadesComponent, { static: false })
  private lovCiudades: LovCiudadesComponent;

  @ViewChild(LovCantonesComponent, { static: false })
  private lovCantones: LovCantonesComponent;


  @ViewChild(LovParroquiasComponent, { static: false })
  public lovParroquias: LovParroquiasComponent;

  public totalterrenos: number;

  public msgserror: Message[];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TthuTerrenosEdifEmpl', 'EDIFICIOSTERR', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.optlock = 0;
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
  }

  actualizar() {
    this.registro.fadquisicion = this.fechaToInteger(this.registro.mdatos.fadquisicion);
    this.registro.finscripcion = this.fechaToInteger(this.registro.mdatos.finscripcion);
    super.actualizar();
    this.obtenerCalculoActualizarCampos();
  }

  eliminar() {
    super.eliminar();
    this.obtenerCalculoActualizarCampos();
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    this.espaisexterior = false;
    if (registro.cpais != 'EC') {
      this.espaisexterior = true;
    }

    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.secuencia', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenPais', 'nombre', 'npais', 'i.pk = t.cpais');
    consulta.addSubquery('TgenProvincia', 'nombre', 'nprovincia', `i.pk.cpais = t.cpais and i.pk.cpprovincia=t.cprovincia`);
    consulta.addSubquery('TgenCanton', 'nombre', 'ncanton', `i.pk.cpais = t.cpais and i.pk.cpprovincia=t.cprovincia and i.pk.ccanton=t.ccanton`);
    consulta.addSubquery('TgenParroquia', 'nombre', 'nparroquia', `i.pk.cpais = t.cpais and i.pk.cpprovincia=t.cprovincia and i.pk.ccanton=t.ccanton and i.pk.cparroquia=t.cparroquia`);
    consulta.addSubquery('TgenCiudad', 'nombre', 'nciudad', `i.pk.cpais = t.cpais and i.pk.cpprovincia=t.cprovincia and i.pk.ccanton=t.ccanton and i.pk.cciudad=t.cciudad`);
    consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'ntipodebien', 'i.pk.ccatalogo = t.tipodebienccatalogo and i.pk.cdetalle = t.tipodebiencdetalle');

    consulta.cantidad = 100;
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
    this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    this.obtenerCalculoActualizarCampos();
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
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
  }


  public obtenerCalculoActualizarCampos() {
    let suma = 0;
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const item = this.lregistros[i];

        if (item !== undefined && !this.estaVacio(item.fadquisicion)) {
          item.mdatos.fadquisicion = this.integerToDate(item.fadquisicion);
        }

        if (item !== undefined && !this.estaVacio(item.finscripcion)) {
          item.mdatos.finscripcion = this.integerToDate(item.finscripcion);
        }

        if (item !== undefined && !isNaN(item.avaluo)) {
          suma += parseFloat(item.avaluo);
        }
      }
    }
    this.totalterrenos = suma;
  }

  mostrarLovPais() {
    this.espaisexterior = false;
    this.lovPaisesComponent.mfiltros.pk = '';
    this.lovPaisesComponent.consultar();
    this.lovPaisesComponent.showDialog();
  }


  fijarLovPais(data: any) {
    this.registro.cpais = data.registro.pk;
    this.registro.mdatos.npais = data.registro.nombre;
    if (data.registro.pk === 'EC') {
      this.espaisexterior = false;
      this.registro.cprovincia = null;
      this.registro.mdatos.nprovincia = null;
      this.registro.ccanton = null;
      this.registro.mdatos.ncanton = null;
      this.registro.cparroquia = null;
      this.registro.mdatos.nparroquia = null;
      this.registro.cciudad = null;
      this.registro.mdatos.nciudad = null;
      this.mostrarLovProvincias();
    } else {
      this.espaisexterior = true;
      this.registro.cprovincia = "00";
      this.registro.mdatos.nprovincia = ""
      this.registro.ccanton = "00";
      this.registro.mdatos.ncanton = "";
      this.registro.cparroquia = null;
      this.registro.mdatos.nparroquia = null;
      this.registro.cciudad = null;
      this.registro.mdatos.nciudad = null;
      this.mostrarLovCiudades();
    }
  }

  /**Muestra lov de provincias */
  mostrarLovProvincias(): void {
    this.msgserror = [];
    this.lovProvincias.mfiltros.pk_cpais = this.registro.cpais;

    this.lovProvincias.consultar();
    this.lovProvincias.showDialog();
  }

  /**Retorno de lov de provincias. */
  fijarLovProvinciasSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cprovincia = reg.registro.pk.cpprovincia;
      this.registro.mdatos.nprovincia = reg.registro.nombre;
      //Limpiar datos
      this.registro.ccanton = null;
      this.registro.mdatos.ncanton = null;
      this.registro.cparroquia = null;
      this.registro.mdatos.nparroquia = null;
      this.registro.cciudad = null;
      this.registro.mdatos.nciudad = null;
      this.mostrarLovCantones();
    }
  }



  /**Muestra lov de cantones */
  mostrarLovCantones(): void {
    this.msgserror = [];
    if (this.estaVacio(this.registro.cprovincia)) {
      this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'PROVINCIA REQUERIDO' }];
      return;
    }
    this.lovCantones.mfiltros.pk_cpais = this.registro.cpais;
    this.lovCantones.mfiltros.pk_cpprovincia = this.registro.cprovincia;
    this.lovCantones.consultar();
    this.lovCantones.showDialog();
  }

  /**Retorno de lov de cantones. */
  fijarLovCantonesSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.ccanton = reg.registro.pk.ccanton;
      this.registro.mdatos.ncanton = reg.registro.nombre;

      //Limpiar datos
      this.registro.cparroquia = null;
      this.registro.mdatos.nparroquia = null;
      this.registro.cciudad = null;
      this.registro.mdatos.nciudad = null;
      this.mostrarLovParroquias();
    }
  }


  /**Muestra lov de parroquias */
  mostrarLovParroquias(): void {
    this.msgserror = [];
    if (this.estaVacio(this.registro.cprovincia)) {
      this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'PROVINCIA REQUERIDO' }];
      return;
    }
    if (this.estaVacio(this.registro.ccanton)) {
      this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'CANTÓN REQUERIDO' }];
      return;
    }
    this.lovParroquias.mfiltros.pk_cpais = this.registro.cpais;
    this.lovParroquias.mfiltros.pk_cpprovincia = this.registro.cprovincia;
    this.lovParroquias.mfiltros.pk_ccanton = this.registro.ccanton;
    this.lovParroquias.consultar();
    this.lovParroquias.showDialog();
  }

  /**Retorno de lov de parroquias. */
  fijarLovParroquiasSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cparroquia = reg.registro.pk.cparroquia;
      this.registro.mdatos.nparroquia = reg.registro.nombre;
      //Limpiar datos
      this.registro.cciudad = null;
      this.registro.mdatos.nciudad = null;
      this.mostrarLovCiudades();
    }
  }


  /**Muestra lov de ciudades */
  mostrarLovCiudades(): void {
    this.msgserror = [];
    if (this.estaVacio(this.registro.cprovincia)) {
      this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'PROVINCIA REQUERIDO' }];
      return;
    }

    if (this.estaVacio(this.registro.ccanton)) {
      this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'CANTÓN REQUERIDO' }];
      return;
    }
    this.lovCiudades.mfiltros.pk_cpais = this.registro.cpais;
    this.lovCiudades.mfiltros.pk_cpprovincia = this.registro.cprovincia;
    this.lovCiudades.mfiltros.pk_ccanton = this.registro.ccanton;
    this.lovCiudades.consultar();
    this.lovCiudades.showDialog();
  }

  /**Retorno de lov de ciudades. */
  fijarLovCiudadesSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cciudad = reg.registro.pk.cciudad;
      this.registro.ccanton = reg.registro.pk.ccanton;
      this.registro.mdatos.nciudad = reg.registro.nombre;
    }
  }


  public actualizarRegistro(event: any, reg: any) {
    this.registro.mdatos.tipodebiencdetalle = this.ltipobien.find(src => src.value == event.value).label;
  }

}
