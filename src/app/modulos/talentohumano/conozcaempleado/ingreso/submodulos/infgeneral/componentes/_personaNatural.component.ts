import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovPaisesComponent } from '../../../../../../../modulos/generales/lov/paises/componentes/lov.paises.component';
import { LovNacionalidadesComponent } from '../../../../../../../modulos/generales/lov/nacionalidades/componentes/lov.nacionalidades.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-persona-natural',
  template: `
    <app-lov-nacionalidades #otranacionalidad (eventoCliente)=fijarLovOtraNacionalidadSelec($event)></app-lov-nacionalidades>
    <app-lov-nacionalidades #nacionalidad (eventoCliente)=fijarLovNacionalidadesSelec($event)></app-lov-nacionalidades>
    <app-lov-paises (eventoCliente)="fijarLovPaisNaciSelec($event)"></app-lov-paises>
    `,
  standalone: true,
  imports: [SharedModule, LovPaisesComponent, LovNacionalidadesComponent]
})
export class PersonaNaturalComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild(LovPaisesComponent, { static: false })
  private lovPaises: LovPaisesComponent;


  @ViewChild('nacionalidad', { static: false })
  private lovNacionalidades: LovNacionalidadesComponent;

  @ViewChild('otranacionalidad', { static: false })
  private lovOtraNacionalidades: LovNacionalidadesComponent;

  public lestadocivil: SelectItem[] = [{ label: '...', value: null }];
  public lgenero: SelectItem[] = [{ label: '...', value: null }];
  public lnivelestudios: SelectItem[] = [{ label: '...', value: null }];
  public lprofesion: SelectItem[] = [{ label: '...', value: null }];
  public letnia: SelectItem[] = [{ label: '...', value: null }];
  public lcompartereligion: SelectItem[] = [{ label: '...', value: null }];
  public lreligion: SelectItem[] = [{ label: '...', value: null }];
  public edad;
  public mostrarDialogoTratamDatos = false;
  public mostrarReporteTratamientoDatos = false;


  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TthuNatural', 'NATURAL', true);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
    this.llenarGenero();
    this.llenarEstadoCivil();
    this.llenarNivelEstudios();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.estadocivilccatalogo = 211;
    this.registro.nivelestudiosccatalogo = 212;
    this.registro.profesionccatalogo = 216;
    this.registro.creenciareligiosaccatalogo = 70;
    this.registro.compartecreenciaccatalogo = 71;
    this.registro.optlock = 0;
    if (this.tran === 62) {
      this.registro.ctramite = 'ING';
      this.registro.cestado = '1';
    }
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
  }

  actualizar() {
    if (this.tran === 63 || this.tran === 1022) {
      this.registro.ctramite = 'ACT';
      this.registro.cestado = '1';
    }
    super.actualizar();
    this.registro.creenciareligiosaccatalogo = 70;
    this.registro.compartecreenciaccatalogo = 71;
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
    if (this.tran !== 1022) {
      this.crearDtoConsulta();
      super.consultar();
    }
  }

  public crearDtoConsulta(): Consulta {

    if (this.tran === 62) {
      this.entityBean = 'TperNatural';
    }

    this.fijarFiltrosConsulta();
    if (this.tran === 63 || this.tran === 1021 || this.tran === 1022) {
      const consulta = super.crearConsulta(this.entityBean, 'N', 't.cpersona', this.mfiltros, this.mfiltrosesp);
      consulta.addSubquery('TgenNacionalidad', 'nombre', 'nnacionalidad', 'i.pk = t.cnacionalidad');
      consulta.addSubquery('TgenNacionalidad', 'nombre', 'nnacionalidadadicional', 'i.pk = t.cnacionalidadadicional');
      this.addConsulta(consulta);
      const consultaPais = super.crearConsulta(this.entityBean, 'N', 't.cpersona', this.mfiltros, this.mfiltrosesp);
      consulta.addSubquery('TgenPais', 'nombre', 'npaisnacimiento', 'i.pk = t.cpaisnacimiento');
      this.addConsulta(consultaPais);
      return consulta;
    } else {
      this.fijarFiltrosConsulta();
      const consulta = super.crearConsulta(this.entityBean, 'N', 't.pk.cpersona', this.mfiltros, this.mfiltrosesp);
      consulta.addSubquery('TgenNacionalidad', 'nombre', 'nnacionalidad', 'i.pk = t.cnacionalidad');
      consulta.addSubquery('TgenNacionalidad', 'nombre', 'nnacionalidadadicional', 'i.pk = t.cnacionalidadadicional');
      this.addConsulta(consulta);
      const consultaPais = super.crearConsulta(this.entityBean, 'N', 't.pk.cpersona', this.mfiltros, this.mfiltrosesp);
      consulta.addSubquery('TgenPais', 'nombre', 'npaisnacimiento', 'i.pk = t.cpaisnacimiento');
      this.addConsulta(consultaPais);
      return consulta;
    }

  }

  public fijarFiltrosConsulta() {
    this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {

    let listaRolesTratamientoDatos;
    if (typeof (resp.ROLESPERMITIDOSTRATAMIENTODATOS) != "undefined") {
      let rolesTratamientoDatos = resp.ROLESPERMITIDOSTRATAMIENTODATOS.texto != null ? resp.ROLESPERMITIDOSTRATAMIENTODATOS.texto : "";
      listaRolesTratamientoDatos = rolesTratamientoDatos.split(",");
    }
    /* if (resp.TPERTRAMIENTODATOS.length == 0 && (this.tran === 8 || this.tran === 9)) {
      this.mostrarDialogoTratamDatos = listaRolesTratamientoDatos.includes(this.appService.crol);
    } */
    /* this.mostrarReporteTratamientoDatos = listaRolesTratamientoDatos.includes(this.appService.crol);
    if (this.mostrarReporteTratamientoDatos && !(this.tran === 8 || this.tran === 9)) {
      this.mostrarReporteTratamientoDatos = false;
    } */

    super.postQueryEntityBean(resp);
    this.calcularEdad();
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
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

  validaGrabar() {
    return super.validaGrabar('NO HA REALIZADO LA VALIDACIÓN DEL FORMULARIO INFORMACIÓN GENERAL');
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  /**Muestra lov de nacionalidades */
  mostrarLovNacionalidades(): void {
    this.lovNacionalidades.mfiltros.pk = 'ECU';
    this.lovNacionalidades.consultar();
    this.lovNacionalidades.showDialog();
  }

  /**Retorno de lov de nacionalidades. */
  fijarLovNacionalidadesSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cnacionalidad = reg.registro.pk;
      this.registro.mdatos.nnacionalidad = reg.registro.nombre;
    }
  }

  /**Muestra lov de otra nacionalidad */
  mostrarLovOtraNacionalidad(): void {
    this.lovOtraNacionalidades.consultar();
    this.lovOtraNacionalidades.showDialog();
  }

  /**Retorno de lov de nacionalidades. */
  fijarLovOtraNacionalidadSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cnacionalidadadicional = reg.registro.pk;
      this.registro.mdatos.nnacionalidadadicional = reg.registro.nombre;
    }
  }

  /**Muestra lov de paises */
  mostrarLovPaisNaci(): void {
    this.lovPaises.mfiltros.pk = '';
    this.lovPaises.consultar();
    this.lovPaises.showDialog();
  }

  /**Retorno de lov de paises. */
  fijarLovPaisNaciSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cpaisnacimiento = reg.registro.pk;
      this.registro.mdatos.npaisnacimiento = reg.registro.nombre;
    }
  }

  llenarGenero() {
    this.lgenero = [];
    this.lgenero.push({ label: '...', value: null });
    this.lgenero.push({ label: 'MASCULINO', value: 'M' });
    this.lgenero.push({ label: 'FEMENINO', value: 'F' });
  }

  llenarEstadoCivil() {
    this.lestadocivil = [];
    this.lestadocivil.push({ label: '...', value: null });
    this.lestadocivil.push({ label: 'CASADO/A', value: 'C' });
    this.lestadocivil.push({ label: 'DIVORCIADO/A', value: 'D' });
    this.lestadocivil.push({ label: 'SOLTERO/A', value: 'S' });
    this.lestadocivil.push({ label: 'UNIONLIBRE', value: 'U' });
    this.lestadocivil.push({ label: 'VIUDO/A', value: 'V' });
  }

  llenarNivelEstudios() {
    this.lnivelestudios = [];
    this.lnivelestudios.push({ label: '...', value: null });
    this.lnivelestudios.push({ label: 'FORMACION TECNICA', value: 'T' });
    this.lnivelestudios.push({ label: 'POSGRADO', value: 'G' });
    this.lnivelestudios.push({ label: 'PRIMARIA', value: 'P' });
    this.lnivelestudios.push({ label: 'SECUNDARIA', value: 'S' });
    this.lnivelestudios.push({ label: 'SIN ESTUDIOS', value: 'N' });
    this.lnivelestudios.push({ label: 'UNIVERSITARIA', value: 'U' });
  }

  calcularEdad() {
    if (this.registro.fnacimiento) {
      let fnacimiento = this.registro.fnacimiento;
      if (typeof fnacimiento === 'string') {
        fnacimiento = new Date(fnacimiento)
      }
      if (fnacimiento > new Date()) {
        this.mostrarMensajeError("LA FECHA DE NACIMIENTO NO PUEDE SER MAYOR QUE LA FECHA ACTUAL");
        this.edad = '';
        this.limpiarFNacimiento(this);
      } else {
        const timeDiff = Math.abs(Date.now() - fnacimiento);
        let edad = (timeDiff / (1000 * 3600 * 24)) / 365;
        edad = Number(edad.toFixed(2));
        this.edad = edad + ' AÑOS';
      }
    }
  }

  limpiarFNacimiento(comp) {
    setTimeout(function () {
      comp.registro.fnacimiento = null;
    }, 500);
  }

  validarEmail() {
    console.log(this.registro);
  }

  setComparteReligion(event) {
    if (event.value == 'N') {
      this.registro.creenciareligiosacdetalle = null;
    }
  }

  capturaDetalle() {
    const selectedOption = this.lestadocivil.find(option => option.value === this.registro.estadocivilcdetalle);
    if (selectedOption) {
      this.registro.mdatos.nestadocivil = selectedOption.label;
    }
  }

  capturaGenero() {
    const opcion = this.lgenero.find(option => option.value === this.registro.genero);
    if (opcion) {
      this.registro.mdatos.ngenero = opcion.label;

    }
  }

  capturaEtnia() {
    const opcion = this.letnia.find(option => option.value === this.registro.etniacdetalle);
    if (opcion) {
      this.registro.mdatos.netnia = opcion.label;
    }
  }

  capturaCreencia() {
    const opcionComparte = this.lcompartereligion.find(option => option.value === this.registro.compartecreenciacdetalle);
    if (opcionComparte) {
      this.registro.mdatos.ncompartecreencia = opcionComparte.label;
    }
    const opcion = this.lreligion.find(option => option.value === this.registro.creenciareligiosacdetalle);
    if (opcion) {
      this.registro.mdatos.ncreenciareligiosa = opcion.label;
    }
  }

  capturaNivelEstudios() {
    const opcion = this.lnivelestudios.find(option => option.value === this.registro.nivelestudioscdetalle);
    if (opcion) {
      this.registro.mdatos.nnivelestudios = opcion.label;
    }
  }

  capturaProfesion() {
    const opcion = this.lprofesion.find(option => option.value === this.registro.profesioncdetalle);
    if (opcion) {
      this.registro.mdatos.nprofesion = opcion.label;
    }
  }

}